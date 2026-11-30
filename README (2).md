# Amanah-ZIS

Platform ZISWAF digital (zakat, infak, sedekah, wakaf) yang mengutamakan privasi pengguna, dibangun untuk Tugas Besar mata kuliah ICT dan Islam (Topik D: aplikasi privacy-first berbasis prinsip Digital Amanah).

> **Status:** draf panduan developer. Bagian bertanda `[isi]` dilengkapi setelah PIC teknis memilih stack.

## Stack

| Bagian | Pilihan |
| --- | --- |
| Opsi A | Django (Python) + PostgreSQL |
| Opsi B | Next.js (TypeScript) + Supabase + Vercel |
| **Stack terpilih** | **[isi setelah PIC memutuskan]** |

Skema database ada di [`schema.sql`](./schema.sql) dan berlaku untuk kedua opsi.

## Aturan yang tidak boleh dilanggar

1. **Data minimal.** Kumpulkan hanya yang dibutuhkan layanan. Jangan simpan lokasi presisi, daftar kontak, atau alamat IP.
2. **Enkripsi data sensitif** (nama, email, nominal donasi) dengan AES-256-GCM memakai pustaka standar yang teruji. Jangan membuat algoritma enkripsi sendiri. Nonce harus unik di setiap enkripsi dan disimpan bersama ciphertext.
3. **Kunci tidak boleh ada di database atau repositori.** Simpan di environment variable atau secret manager.
4. **Kata sandi** di-hash dengan argon2 atau bcrypt, tidak pernah dicatat di log.
5. **Least privilege.** Setiap peran hanya mendapat akses yang dibutuhkan tugasnya (lihat matriks di bawah).
6. **Audit log hanya boleh ditambah** dan tidak boleh berisi data sensitif.
7. **Data uji hanya data sintetis.** Jangan memakai data donatur nyata, termasuk di deploy publik.
8. **Jangan commit file `.env`.** Repositori ini publik.

## Konvensi komentar syariah di kode

Penilaian tugas mengharuskan prinsip syariah tampak di dalam kode. Setiap fungsi atau modul yang menerapkan prinsip tersebut diberi komentar dengan format:

```
# [SYARIAH] <prinsip>: <alasan singkat>. Rujukan: <dalil atau kaidah>
```

Contoh:

```
# [SYARIAH] Amanah: nominal donasi dienkripsi sebelum disimpan. Rujukan: QS. An-Nisa: 58
```

Rujukan dalil yang sudah dipetakan per fitur ada di `docs/Pemetaan_Dalil_per_Fitur_Amanah-ZIS.pdf`. Jangan menulis rujukan yang belum diverifikasi tim Sharia.

## Fitur dan kriteria penerimaan

| # | Fitur | Selesai jika |
| --- | --- | --- |
| 1 | Registrasi dan login dengan data minimal | Hanya email, nama, dan kata sandi yang diminta; email dan nama tersimpan terenkripsi |
| 2 | Donasi, termasuk opsi anonim | Nominal tersimpan terenkripsi; donasi anonim tidak menampilkan identitas donatur ke amil |
| 3 | RBAC tiga peran | Setiap peran tidak bisa mengakses data di luar kewenangannya (lihat matriks) |
| 4 | Dasbor kedaulatan data | Donatur bisa melihat, mengekspor (JSON), dan menghapus (anonimisasi) datanya sendiri |
| 5 | Audit log | Setiap akses data sensitif dan permintaan data tercatat; log tidak bisa diubah atau dihapus |
| 6 | Halaman transparansi penyaluran | Menampilkan penyaluran per program dan kategori tanpa identitas penerima |

## Matriks hak akses

| Sumber daya | Donatur | Amil | Admin |
| --- | --- | --- | --- |
| Profil dan donasi milik sendiri | Lihat, ubah | Tidak ada | Tidak ada |
| Daftar donasi non-anonim | Tidak ada | Lihat | Tidak ada |
| Donasi anonim | Tidak ada | Lihat tanpa identitas | Tidak ada |
| Program dan penyaluran | Lihat ringkasan publik | Buat, ubah | Lihat |
| Audit log | Tidak ada | Tidak ada | Lihat |
| Kelola pengguna | Tidak ada | Tidak ada | Buat, nonaktifkan |
| Dasbor kedaulatan data | Penuh untuk data sendiri | Tidak ada | Memproses permintaan tertunda |

Catatan: admin tidak otomatis bisa membaca data donasi. Amil membaca donasi hanya lewat `amil_donation_view`.

## Alur penghapusan akun (anonimisasi)

1. Donatur mengajukan penghapusan dan mengonfirmasi ulang kata sandi.
2. Aplikasi mengosongkan `email_enc`, `email_hash`, `name_enc`, dan `password_hash`, lalu mengisi `anonymized_at`.
3. Catatan donasi tetap ada tanpa identitas agar pembukuan dana utuh.
4. Aksi dicatat di `audit_logs`.

Kebijakan ini masih menunggu konfirmasi dosen pengampu.

## Variabel lingkungan

Salin `.env.example` menjadi `.env` (jangan di-commit). Buat kunci dengan:

```
openssl rand -base64 32
```

```
# .env.example
DATABASE_URL=
ENCRYPTION_KEY=        # 32 byte, base64, untuk AES-256-GCM
HMAC_KEY=              # kunci terpisah untuk email_hash
SESSION_SECRET=

# Hanya Opsi B (Supabase)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # RAHASIA: hanya di sisi server, jangan ke klien atau repositori
```

## Menjalankan secara lokal

```
[isi setelah stack dipilih]
```

## Rencana pengujian

Centang setelah lolos.

- [ ] Salinan database langsung: kolom email, nama, dan nominal tidak terbaca
- [ ] Donatur tidak bisa membuka donasi donatur lain
- [ ] Amil melihat donasi anonim tanpa identitas
- [ ] Amil tidak bisa membuka audit log
- [ ] Input berisi karakter injeksi SQL dan skrip ditolak atau dinetralkan
- [ ] Setelah hapus akun, email dan nama tidak bisa dipulihkan dan login nonaktif
- [ ] Ekspor hanya berisi data pengguna yang meminta
- [ ] Login berulang dibatasi (rate limiting)
- [ ] Pemeriksaan kerentanan umum dengan daftar periksa OWASP

## Pembagian kerja (Minggu 10-12)

| Peran | Fokus |
| --- | --- |
| Lead Software Engineer | Setup repositori, autentikasi, RBAC, enkripsi kolom, audit log |
| Data Engineer, QA, dan UI/UX | Menjalankan `schema.sql`, data sintetis, rancangan antarmuka, skrip uji |
| Project Leader, Sharia, dan Technical Writer | Pemetaan dalil, tinjauan kepatuhan syariah, laporan IEEE |

## Kontribusi

- Kerjakan di branch terpisah, jangan langsung ke `main`.
- Pull request ditinjau minimal satu anggota lain sebelum digabung.
- Pesan commit singkat dan jelas, misalnya `feat: enkripsi nominal donasi`.

## Transparansi penggunaan AI

Jika AI generatif dipakai untuk membantu kode atau penulisan, catat di sini bagian apa dan untuk apa, sesuai ketentuan panduan tugas: `[isi]`.

## Lisensi

`[isi sesuai ketentuan tugas]`
