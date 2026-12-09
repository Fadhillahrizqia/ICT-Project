
'use client'

import { useState } from 'react'
import Link from 'next/link'
import AuthSidePanel from '@/components/auth-side-panel'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreePrivacy, setAgreePrivacy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')

    if (password.length < 8) {
      setMessage('Kata sandi minimal 8 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setMessage('Konfirmasi kata sandi tidak cocok.')
      return
    }

    if (!agreePrivacy) {
      setMessage('Silakan setujui kebijakan privasi terlebih dahulu.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      })

      const result = await response.json()

      setMessage(
        result.message ||
          (response.ok
            ? 'Registrasi berhasil.'
            : 'Registrasi gagal. Silakan coba lagi.')
      )

      if (response.ok) {
        setName('')
        setEmail('')
        setPassword('')
        setConfirmPassword('')
        setAgreePrivacy(false)
      }
    } catch {
      setMessage('Tidak dapat terhubung ke server. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[48%_52%]">
      <AuthSidePanel
        eyebrow="MULAI BERBAGI KEBAIKAN"
        title="Buat akun dan mulai perjalanan kebaikanmu."
        description="Kelola aktivitas donasi dan kendalikan data pribadi melalui satu akun."
        footer="Privasi kamu adalah bagian dari amanah kami."
      />

      <section className="flex min-h-screen items-center justify-center px-6 py-10 md:px-[70px]">
        <div className="w-full max-w-[420px]">

          <Link
            href="/"
            className="mb-8 flex items-center gap-3 text-[21px] font-extrabold text-[#123D32] lg:hidden"
          >
            <div className="grid h-[38px] w-[38px] place-items-center rounded-xl bg-[#123D32] text-xl text-white">
              A
            </div>
            Amanah-ZIS
          </Link>

          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold tracking-[0.15em] text-[#174f40]">
              BUAT AKUN BARU
            </p>

            <h2 className="text-3xl font-bold text-[#1c2923]">
              Daftar sebagai donatur
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#68736c]">
              Lengkapi informasi berikut untuk membuat akun.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#26372e]">
                Nama lengkap
              </label>

              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama lengkap"
                className="w-full rounded-lg border border-[#dce5dc] bg-white px-4 py-3 text-sm text-[#26372e] outline-none transition focus:border-[#174f40] focus:ring-2 focus:ring-[#174f40]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#26372e]">
                Email
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-lg border border-[#dce5dc] bg-white px-4 py-3 text-sm text-[#26372e] outline-none transition focus:border-[#174f40] focus:ring-2 focus:ring-[#174f40]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#26372e]">
                Kata sandi
              </label>

              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full rounded-lg border border-[#dce5dc] bg-white px-4 py-3 text-sm text-[#26372e] outline-none transition focus:border-[#174f40] focus:ring-2 focus:ring-[#174f40]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#26372e]">
                Konfirmasi kata sandi
              </label>

              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Masukkan ulang kata sandi"
                className="w-full rounded-lg border border-[#dce5dc] bg-white px-4 py-3 text-sm text-[#26372e] outline-none transition focus:border-[#174f40] focus:ring-2 focus:ring-[#174f40]/10"
              />
            </div>

            <div className="flex items-start gap-3">
              <input
                id="showPassword"
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#174f40]"
              />

              <label
                htmlFor="showPassword"
                className="text-xs text-[#59645d]"
              >
                Tampilkan kata sandi
              </label>
            </div>

            <div className="flex items-start gap-3">
              <input
                id="agreePrivacy"
                type="checkbox"
                checked={agreePrivacy}
                onChange={(e) => setAgreePrivacy(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#174f40]"
              />

              <label
                htmlFor="agreePrivacy"
                className="text-xs leading-5 text-[#59645d]"
              >
                Saya telah membaca dan menyetujui kebijakan privasi.
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#174f40] py-3 text-sm font-semibold text-white transition hover:bg-[#103d31] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Memproses...' : 'Buat Akun'}
            </button>
          </form>

          {message && (
            <p className="mt-5 rounded-lg bg-[#edf3ee] px-4 py-3 text-sm text-[#174f40]">
              {message}
            </p>
          )}

          <p className="mt-7 text-center text-sm text-[#68736c]">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="font-semibold text-[#174f40] hover:underline"
            >
              Masuk
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
