
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { decryptText, encryptText } from '@/lib/crypto'
import DonaturSidebar from '@/components/donatur-sidebar'

type ProfilePageProps = {
  searchParams: Promise<{ status?: string }>
}

export default async function DonaturProfilePage({
  searchParams,
}: ProfilePageProps) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('role, name_enc')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'donatur') redirect('/dashboard')

  let fullName = ''

  try {
    fullName = profile.name_enc
      ? decryptText(profile.name_enc)
      : ''
  } catch {
    fullName = ''
  }

  const email = user.email ?? ''
  const initials = fullName
    ? fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join('')
        .toUpperCase()
    : email.slice(0, 2).toUpperCase()

  const { status } = await searchParams

  async function updateProfile(formData: FormData) {
    'use server'

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'donatur') redirect('/dashboard')

    const name = String(formData.get('name') ?? '').trim()
    const newEmail = String(formData.get('email') ?? '')
      .trim()
      .toLowerCase()

    if (!name || !newEmail) {
      redirect('/dashboard/donatur/profil?status=invalid')
    }

    const admin = createAdminClient()

    const { error: nameError } = await admin
      .from('users')
      .update({ name_enc: encryptText(name) })
      .eq('id', user.id)

    if (nameError) {
      redirect('/dashboard/donatur/profil?status=error')
    }

    if (newEmail !== user.email) {
      const { error: emailError } = await supabase.auth.updateUser({
        email: newEmail,
      })

      if (emailError) {
        redirect('/dashboard/donatur/profil?status=email-error')
      }

      redirect('/dashboard/donatur/profil?status=email-pending')
    }

    redirect('/dashboard/donatur/profil?status=saved')
  }

  async function updatePassword(formData: FormData) {
    'use server'

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user || !user.email) redirect('/login')

    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'donatur') redirect('/dashboard')

    const currentPassword = String(
      formData.get('currentPassword') ?? ''
    )
    const newPassword = String(
      formData.get('newPassword') ?? ''
    )

    if (!currentPassword || newPassword.length < 8) {
      redirect('/dashboard/donatur/profil?status=password-invalid')
    }

    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      })

    if (loginError) {
      redirect('/dashboard/donatur/profil?status=password-wrong')
    }

    const { error: updateError } =
      await supabase.auth.updateUser({
        password: newPassword,
      })

    if (updateError) {
      redirect('/dashboard/donatur/profil?status=password-error')
    }

    redirect('/dashboard/donatur/profil?status=password-saved')
  }

  return (
    <main className="min-h-screen bg-[#f4f8f3] lg:flex">
      <DonaturSidebar activePage="profil" />

      <section className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#7a887e]">
                Amanah-ZIS / Dashboard / Profil
              </p>
              <h1 className="mt-2 text-2xl font-bold text-[#1c2923]">
                Profil dan Privasi
              </h1>
              <p className="mt-2 text-sm text-[#718077]">
                Kelola informasi akun dan keamanan akun kamu.
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#dce9df] text-sm font-bold text-[#174f40]">
              {initials || 'D'}
            </div>
          </div>

          {status && (
            <div className="mb-6 rounded-xl border border-[#dce5dc] bg-white px-5 py-4 text-sm text-[#365b47]">
              {status === 'saved' && 'Informasi akun berhasil diperbarui.'}
              {status === 'email-pending' && 'Permintaan perubahan email berhasil. Silakan cek email baru untuk konfirmasi.'}
              {status === 'email-error' && 'Perubahan email gagal diproses. Silakan coba kembali.'}
              {status === 'error' && 'Nama gagal diperbarui. Silakan coba kembali.'}
              {status === 'invalid' && 'Nama dan email wajib diisi.'}
              {status === 'password-saved' && 'Kata sandi berhasil diubah.'}
              {status === 'password-invalid' && 'Isi kata sandi saat ini dan gunakan kata sandi baru minimal 8 karakter.'}
              {status === 'password-wrong' && 'Kata sandi saat ini tidak sesuai.'}
              {status === 'password-error' && 'Kata sandi gagal diubah. Silakan coba kembali.'}
            </div>
          )}

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-[#e5ece4] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#24352b]">
                Informasi akun
              </h2>
              <p className="mt-1 text-sm text-[#7a887e]">
                Informasi dasar akun donatur.
              </p>

              <form action={updateProfile} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium text-[#35483c]"
                  >
                    Nama lengkap
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    defaultValue={fullName}
                    className="w-full rounded-lg border border-[#dce5dc] px-4 py-3 text-sm text-[#24352b] outline-none focus:border-[#174f40] focus:ring-2 focus:ring-[#174f40]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-[#35483c]"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    defaultValue={email}
                    className="w-full rounded-lg border border-[#dce5dc] px-4 py-3 text-sm text-[#24352b] outline-none focus:border-[#174f40] focus:ring-2 focus:ring-[#174f40]/10"
                  />
                  <p className="mt-2 text-xs text-[#89958d]">
                    Perubahan email memerlukan konfirmasi melalui email baru.
                  </p>
                </div>

                <button
                  type="submit"
                  className="rounded-lg bg-[#174f40] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103d31]"
                >
                  Simpan Perubahan
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-[#e5ece4] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#24352b]">
                Keamanan akun
              </h2>
              <p className="mt-1 text-sm text-[#7a887e]">
                Jaga keamanan akses akun kamu.
              </p>

              <form action={updatePassword} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="currentPassword"
                    className="mb-2 block text-sm font-medium text-[#35483c]"
                  >
                    Kata sandi saat ini
                  </label>
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    required
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-[#dce5dc] px-4 py-3 text-sm text-[#24352b] outline-none focus:border-[#174f40] focus:ring-2 focus:ring-[#174f40]/10"
                    placeholder="Masukkan kata sandi saat ini"
                  />
                </div>

                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-2 block text-sm font-medium text-[#35483c]"
                  >
                    Kata sandi baru
                  </label>
                  <input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full rounded-lg border border-[#dce5dc] px-4 py-3 text-sm text-[#24352b] outline-none focus:border-[#174f40] focus:ring-2 focus:ring-[#174f40]/10"
                    placeholder="Minimal 8 karakter"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-lg border border-[#174f40] px-5 py-3 text-sm font-semibold text-[#174f40] transition hover:bg-[#edf4ef]"
                >
                  Ubah Kata Sandi
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
