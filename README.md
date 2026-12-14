# Amanah-ZIS

Platform ZISWAF digital (zakat, infak, sedekah, wakaf) yang mengutamakan privasi pengguna, dibangun untuk Tugas Besar mata kuliah ICT dan Islam (Topik D: aplikasi privacy-first berbasis prinsip Digital Amanah) di Jurusan Informatika, UIN Sunan Gunung Djati Bandung.

> **Status:** Final (Stack terpilih: **Opsi B — Next.js + Supabase + Vercel**).

## Stack

| Bagian | Pilihan |
| --- | --- |
| Opsi A | Django (Python) + PostgreSQL |
| Opsi B | Next.js (TypeScript) + Supabase + Vercel |
| **Stack terpilih** | **Opsi B — Next.js (TypeScript) + Supabase + Vercel** |

Skema database ada di [`schema.sql`](./schema.sql).

## Aturan yang tidak boleh dilanggar

1. **Data minimal.** Kumpulkan hanya yang dibutuhkan layanan. Jangan simpan lokasi presisi, daftar kontak, atau alamat IP di level aplikasi/database (log infrastruktur dari platform hosting/deployment berada di luar kendali langsung aplikasi).
2. **Enkripsi data sensitif** (nama, email, nominal donasi) dengan AES-256-GCM memakai pustaka standar yang teruji. Jangan membuat algoritma enkripsi sendiri. Nonce harus unik di setiap enkripsi dan disimpan bersama ciphertext. *(Catatan: enkripsi pada rancangan ini berjalan di sisi server aplikasi, bukan end-to-end encryption).*
3. **Kunci tidak boleh ada di database atau repositori.** Simpan di environment variable atau secret manager.
4. **Kata sandi** di-hash dengan argon2 atau bcrypt, tidak pernah dicatat di log.
5. **Least privilege.** Setiap peran hanya mendapat akses yang dibutuhkan tugasnya (lihat matriks di bawah).
6. **Audit log hanya boleh ditambah** (append-only) dan tidak boleh berisi data sensitif.
7. **Data uji hanya data sintetis.** Jangan memakai data donatur nyata, termasuk di deploy publik (`https://amanah-zis.vercel.app/`).
8. **Jangan commit file `.env`.** Repositori ini publik.

## Konvensi komentar syariah di kode

Penilaian tugas mengharuskan prinsip syariah tampak di dalam kode. Setiap fungsi atau modul yang menerapkan prinsip tersebut diberi komentar dengan format:

```text
# [SYARIAH] <prinsip>: <alasan singkat>. Rujukan: <dalil atau kaidah>
