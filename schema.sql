-- =====================================================================
-- Amanah-ZIS: skema basis data (PostgreSQL 14+)
-- Cocok untuk Opsi A (Django/PostgreSQL) dan Opsi B (Supabase).
--
-- STATUS: draf awal. Jalankan sekali di database kosong untuk memastikan
-- tidak ada galat sebelum dipakai. Semua data uji harus data sintetis.
--
-- Konvensi: kolom berakhiran _enc berisi ciphertext (AES-256-GCM) yang
-- dibuat di APLIKASI, bukan di database. Simpan nonce bersama ciphertext
-- (misalnya nonce || ciphertext || tag dalam satu nilai BYTEA).
-- Kunci enkripsi TIDAK boleh disimpan di database atau repositori.
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- untuk gen_random_uuid()

-- ---------------------------------------------------------------------
-- Tipe enumerasi
-- ---------------------------------------------------------------------
CREATE TYPE user_role           AS ENUM ('donatur', 'amil', 'admin');
CREATE TYPE donation_type       AS ENUM ('zakat', 'infak', 'sedekah', 'wakaf');
CREATE TYPE data_request_type   AS ENUM ('export', 'delete');
CREATE TYPE data_request_status AS ENUM ('pending', 'done', 'rejected');

-- ---------------------------------------------------------------------
-- users
-- [SYARIAH] Data minimal dan perlindungan identitas.
--   Dasar: larangan tajassus (QS. Al-Hujurat: 12), amanah (QS. An-Nisa: 58).
--
-- email_hash = HMAC-SHA256(email dinormalisasi, kunci HMAC terpisah),
-- hanya dipakai untuk mencari akun saat login (blind index).
--
-- Opsi B (Supabase Auth): email dan kata sandi disimpan oleh layanan di
-- auth.users. Dalam kasus itu, jadikan id di bawah ini sama dengan
-- auth.users.id, lalu hapus kolom email_enc, email_hash, password_hash.
-- ---------------------------------------------------------------------
CREATE TABLE users (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email_enc      BYTEA,
    email_hash     CHAR(64) UNIQUE,
    name_enc       BYTEA,
    password_hash  TEXT,                       -- argon2 atau bcrypt, bukan teks asli
    role           user_role   NOT NULL DEFAULT 'donatur',
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    anonymized_at  TIMESTAMPTZ,                -- terisi saat akun dihapus (anonimisasi)

    -- Akun aktif wajib punya data lengkap. Akun teranonimisasi boleh kosong.
    CONSTRAINT users_active_requires_data CHECK (
        anonymized_at IS NOT NULL
        OR (email_enc IS NOT NULL AND email_hash IS NOT NULL
            AND name_enc IS NOT NULL AND password_hash IS NOT NULL)
    )
);

-- ---------------------------------------------------------------------
-- programs
-- category: untuk zakat pakai golongan asnaf (fakir, miskin, amil,
-- muallaf, riqab, gharimin, fisabilillah, ibnu_sabil). Untuk infak dan
-- sedekah pakai kategori sasaran (yatim, dhuafa, kerabat, musafir, dst).
-- [SYARIAH] QS. At-Taubah: 60 (zakat), QS. Al-Baqarah: 215 (infak/sedekah).
-- ---------------------------------------------------------------------
CREATE TABLE programs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT NOT NULL,
    description TEXT,
    category    TEXT NOT NULL,
    created_by  UUID NOT NULL REFERENCES users(id),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- donations
-- [SYARIAH] Donasi anonim: QS. Al-Baqarah: 271; HR. Bukhari no. 1423 dan
--   Muslim no. 1031. Anonim hanya di antarmuka dan untuk amil; jejak
--   internal (user_id dan audit_logs) tetap ada.
-- amount_enc: nominal terenkripsi (Amanah, Hifz al-Mal).
-- ---------------------------------------------------------------------
CREATE TABLE donations (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID NOT NULL REFERENCES users(id),
    program_id   UUID NOT NULL REFERENCES programs(id),
    type         donation_type NOT NULL,
    amount_enc   BYTEA NOT NULL,
    is_anonymous BOOLEAN NOT NULL DEFAULT false,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_donations_user    ON donations(user_id);
CREATE INDEX idx_donations_program ON donations(program_id);

-- ---------------------------------------------------------------------
-- distributions
-- amount sengaja tidak dienkripsi: data agregat penyaluran, bukan data
-- pribadi. recipient_code adalah kode samaran, BUKAN identitas penerima.
-- ---------------------------------------------------------------------
CREATE TABLE distributions (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    program_id     UUID NOT NULL REFERENCES programs(id),
    amount         NUMERIC(18,2) NOT NULL CHECK (amount > 0),
    recipient_code TEXT NOT NULL,
    distributed_by UUID NOT NULL REFERENCES users(id),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_distributions_program ON distributions(program_id);

-- ---------------------------------------------------------------------
-- audit_logs (hanya boleh ditambah)
-- [SYARIAH] Akuntabilitas pencatatan (analogi QS. Al-Baqarah: 282).
-- Alamat IP sengaja TIDAK dicatat (minimisasi data).
-- Jangan pernah menulis data sensitif (nominal, email, nama) ke kolom ini.
-- ---------------------------------------------------------------------
CREATE TABLE audit_logs (
    id          BIGSERIAL PRIMARY KEY,
    actor_id    UUID REFERENCES users(id),     -- NULL untuk aksi sistem
    action      TEXT NOT NULL,                 -- mis. view_donation, export_data, delete_account
    object_type TEXT,
    object_id   UUID,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_actor_time ON audit_logs(actor_id, created_at);

-- Lapis pengaman di dalam database: UPDATE dan DELETE ditolak.
CREATE OR REPLACE FUNCTION audit_logs_block_changes() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'audit_logs bersifat append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_logs_no_update_delete
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION audit_logs_block_changes();

-- ---------------------------------------------------------------------
-- data_requests (dasar dasbor kedaulatan data)
-- [SYARIAH] La dharar wa la dhirar (Arba'in an-Nawawi no. 32).
-- Rujukan hukum positif: UU No. 27 Tahun 2022 (hak akses, salinan, dan
-- penghapusan data pribadi). Baca pasalnya dari teks resmi.
-- ---------------------------------------------------------------------
CREATE TABLE data_requests (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID NOT NULL REFERENCES users(id),
    type         data_request_type NOT NULL,
    status       data_request_status NOT NULL DEFAULT 'pending',
    requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    processed_at TIMESTAMPTZ
);
CREATE INDEX idx_data_requests_user ON data_requests(user_id);

-- ---------------------------------------------------------------------
-- View untuk membatasi apa yang bisa dilihat peran tertentu
-- ---------------------------------------------------------------------

-- Amil hanya boleh membaca donasi lewat view ini. Untuk donasi anonim,
-- identitas donatur (donor_id) selalu NULL.
CREATE VIEW amil_donation_view AS
SELECT d.id,
       d.program_id,
       d.type,
       d.amount_enc,
       d.is_anonymous,
       d.created_at,
       CASE WHEN d.is_anonymous THEN NULL ELSE d.user_id END AS donor_id
FROM donations d;

-- Halaman transparansi publik: hanya agregat per program. Tanpa
-- recipient_code dan tanpa distributed_by.
-- [SYARIAH] Transparansi penyaluran tanpa membuka identitas penerima.
CREATE VIEW public_distribution_summary AS
SELECT p.id   AS program_id,
       p.name AS program_name,
       p.category,
       COUNT(d.id)                  AS jumlah_penyaluran,
       COALESCE(SUM(d.amount), 0)   AS total_disalurkan
FROM programs p
LEFT JOIN distributions d ON d.program_id = p.id
GROUP BY p.id, p.name, p.category;

-- ---------------------------------------------------------------------
-- CONTOH hak akses akun aplikasi (Opsi A). Sesuaikan nama dan jalankan
-- manual. Jangan menyimpan kata sandi role di repositori.
-- ---------------------------------------------------------------------
-- CREATE ROLE amanah_app LOGIN PASSWORD '<isi-dari-secret-manager>';
-- GRANT SELECT, INSERT, UPDATE ON users, programs, donations,
--       distributions, data_requests TO amanah_app;
-- GRANT SELECT, INSERT ON audit_logs TO amanah_app;
-- GRANT USAGE ON SEQUENCE audit_logs_id_seq TO amanah_app;
-- GRANT SELECT ON amil_donation_view, public_distribution_summary TO amanah_app;
-- REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM amanah_app;

-- ---------------------------------------------------------------------
-- CONTOH Row Level Security (Opsi B, Supabase). Uji dulu sebelum dipakai.
-- auth.uid() adalah fungsi bawaan Supabase. Kunci service_role melewati
-- RLS, jadi jangan pernah dipakai di sisi klien.
-- ---------------------------------------------------------------------
-- ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY donatur_baca_donasi_sendiri ON donations
--     FOR SELECT USING (user_id = auth.uid());
-- CREATE POLICY donatur_buat_donasi_sendiri ON donations
--     FOR INSERT WITH CHECK (user_id = auth.uid());
--
-- ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY audit_hanya_tambah ON audit_logs
--     FOR INSERT WITH CHECK (true);
-- (Tanpa policy SELECT/UPDATE/DELETE, klien biasa tidak bisa membaca atau
--  mengubah log. Pembacaan oleh admin dibuat lewat fungsi atau policy
--  khusus yang memeriksa peran admin.)
