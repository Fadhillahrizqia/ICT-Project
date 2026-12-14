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
-- audit_logs 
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
