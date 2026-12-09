
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import AuthSidePanel from '@/components/auth-side-panel'

export default function LoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const supabase = createClient()

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[48%_52%]">
      <AuthSidePanel
        eyebrow="SELAMAT DATANG KEMBALI"
        title="Setiap amanah dimulai dari kepercayaan."
        description="Masuk untuk mengelola donasi, memantau program, dan menjaga transparansi bersama."
        footer="© 2026 Amanah-ZIS · Amanah dalam setiap titipan."
      />

      <section className="flex min-h-screen items-center justify-center px-6 py-12 md:px-[70px]">
        <div className="w-full max-w-[420px]">

          <Link
            href="/"
            className="mb-10 flex items-center gap-3 text-[21px] font-extrabold text-[#123D32] lg:hidden"
          >
            <div className="grid h-[38px] w-[38px] place-items-center rounded-xl bg-[#123D32] text-xl text-white">
              A
            </div>
            Amanah-ZIS
          </Link>

          <div className="mb-8">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.13em] text-[#1D5B49]">
              Akun kamu
            </p>

            <h2 className="mt-3 text-[29px] font-bold tracking-tight text-[#26332E]">
              Masuk ke akun
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#68766E]">
              Masukkan email dan kata sandi untuk melanjutkan.
            </p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="mb-5">
              <label className="mb-2 block text-[11px] font-bold text-[#46564D]">
                Email
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="h-[46px] w-full rounded-lg border border-[#DCE3DD] bg-white px-4 text-xs text-[#26332E] outline-none transition focus:border-[#1D5B49]"
              />
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-[11px] font-bold text-[#46564D]">
                Kata sandi
              </label>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="h-[46px] w-full rounded-lg border border-[#DCE3DD] bg-white px-4 pr-14 text-xs text-[#26332E] outline-none transition focus:border-[#1D5B49]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? 'Sembunyikan kata sandi'
                      : 'Tampilkan kata sandi'
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#75827B]"
                >
                  {showPassword ? '◉' : '◎'}
                </button>
              </div>
            </div>

            <div className="mb-2 flex items-center justify-between gap-3 text-[11px]">
              <button
                type="button"
                onClick={() =>
                  setMessage('Fitur lupa kata sandi belum tersedia.')
                }
                className="font-semibold text-[#123D32]"
              >
                Lupa kata sandi?
              </button>

              <label className="flex cursor-pointer items-center gap-2 text-[#75827B]">
                Ingat saya
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#123D32]"
                />
              </label>
            </div>

            {message && (
              <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-[26px] flex w-full items-center justify-center rounded-lg bg-[#123D32] px-5 py-[13px] text-[13px] font-semibold text-white transition hover:bg-[#1D5B49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="mt-[22px] text-center text-[11px] text-[#68766E]">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="font-bold text-[#123D32]"
            >
              Daftar sekarang
            </Link>
          </p>

          <p className="mt-[35px] text-center text-[10px] leading-5 text-[#75827B]">
            Dengan masuk, kamu menyetujui ketentuan dan kebijakan privasi
            Amanah-ZIS.
          </p>
        </div>
      </section>
    </main>
  )
}
