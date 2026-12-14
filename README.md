# Amanah-ZIS

Platform ZISWAF digital (zakat, infak, sedekah, wakaf) yang mengutamakan privasi pengguna, dibangun untuk Tugas Besar mata kuliah ICT dan Islam (Topik D: aplikasi privacy-first berbasis prinsip Digital Amanah) di Jurusan Informatika, UIN Sunan Gunung Djati Bandung.

> **Status:** Final (Stack terpilih: **Opsi B — Next.js + Supabase + Vercel**).

## Stack

| Bagian             | Pilihan                                               |
| ------------------ | ----------------------------------------------------- |
| Opsi A             | Django (Python) + PostgreSQL                          |
| Opsi B             | Next.js (TypeScript) + Supabase + Vercel              |
| **Stack terpilih** | **Opsi B — Next.js (TypeScript) + Supabase + Vercel** |

Skema database ada di [`schema.sql`](./schema.sql).

## Aturan yang tidak boleh dilanggar

1. **Data minimal.** Kumpulkan hanya yang dibutuhkan layanan. Jangan simpan lokasi presisi, daftar kontak, atau alamat IP di level aplikasi/database (log infrastruktur dari platform hosting/deployment berada di luar kendali langsung aplikasi).
2. **Enkripsi data sensitif** (nama, email, nominal donasi) dengan AES-256-GCM memakai pustaka standar yang teruji. Jangan membuat algoritma enkripsi sendiri. Nonce harus unik di setiap enkripsi dan disimpan bersama ciphertext. _(Catatan: enkripsi pada rancangan ini berjalan di sisi server aplikasi, bukan end-to-end encryption)._
3. **Kunci tidak boleh ada di database atau repositori.** Simpan di environment variable atau secret manager.
4. **Kata sandi** di-hash dengan argon2 atau bcrypt, tidak pernah dicatat di log.
5. **Least privilege.** Setiap peran hanya mendapat akses yang dibutuhkan tugasnya (lihat matriks di bawah).
6. **Audit log hanya boleh ditambah** (append-only) dan tidak boleh berisi data sensitif.
7. **Data uji hanya data sintetis.** Jangan memakai data donatur nyata, termasuk di deploy publik (`https://amanah-zis.vercel.app/`).
8. **Jangan commit file `.env`.** Repositori ini publik.

---

## Live Demo & Panduan Pengujian (Production)

- **URL Aplikasi:** [https://amanah-zis.vercel.app](https://amanah-zis.vercel.app)

### Fitur Autentikasi & Uji Coba Peran (RBAC)

1. **Registrasi Multi-Peran (`/register`):**
   - **Donatur:** Daftar langsung tanpa kode khusus.
   - **Amil:** Pilih peran _Amil_ dan masukkan kode otorisasi `AMIL-AMANAH2026`.
   - **Admin:** Pilih peran _Admin_ dan masukkan kode otorisasi `ADMIN-AMANAH2026`.
2. **Pemulihan Kata Sandi (`/forgot-password` & `/reset-password`):**
   - Pengguna dapat mengajukan tautan pengaturan ulang kata sandi melalui email terdaftar pada halaman login.
3. **Uji Imutabilitas Audit Log (TC-08):**
   - Masuk sebagai **Admin** -> buka tab **Audit Log** -> klik **Coba Hapus Log** untuk memverifikasi penolakan otomatis dari _trigger_ PostgreSQL (_append-only_).
