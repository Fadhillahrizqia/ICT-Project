
import { createClient } from '@/lib/supabase/server'
import { decryptText } from '@/lib/crypto'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import DonaturSidebar from '@/components/donatur-sidebar'

const categoryLabels: Record<string, string> = {
  zakat: 'Zakat',
  infak: 'Infak',
  sedekah: 'Sedekah',
  wakaf: 'Wakaf',
}

const categoryStyles: Record<string, string> = {
  zakat: 'bg-gradient-to-br from-[#c9dfd1] to-[#a8cbb9]',
  infak: 'bg-gradient-to-br from-[#eadfbd] to-[#d7c58f]',
  sedekah: 'bg-gradient-to-br from-[#d2e4e8] to-[#b4d0d8]',
  wakaf: 'bg-gradient-to-br from-[#d9d5e9] to-[#bdb5d9]',
}

const categoryOrder: Record<string, number> = {
  zakat: 1,
  infak: 2,
  sedekah: 3,
  wakaf: 4,
}

export default async function DonaturDashboard() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('users')
    .select('role, name_enc')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'donatur') {
    redirect('/dashboard')
  }

  let displayName = user.email?.split('@')[0] || 'Donatur'

  if (profile?.name_enc) {
    try {
      displayName = decryptText(profile.name_enc)
    } catch {
      displayName = user.email?.split('@')[0] || 'Donatur'
    }
  }

  const { data: programs, error } = await supabase
    .from('programs')
    .select('id, name, description, category, created_at')
    .order('created_at', { ascending: true })
    .limit(3)

  const displayPrograms = [...(programs ?? [])].sort(
    (a, b) =>
      (categoryOrder[a.category] ?? 99) -
      (categoryOrder[b.category] ?? 99)
  )

  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const avatarInitials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

  return (
    <main className="min-h-screen bg-[#f4f8f3] lg:flex">
      <DonaturSidebar activePage="dashboard" />

      <section className="min-w-0 flex-1 px-6 py-8 lg:px-10 lg:py-9">
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-[#89958d]">
              <Link
                href="/dashboard/donatur"
                className="hover:text-[#174f40]"
              >
                Dashboard
              </Link>
              <span>/</span>
              <span>Dashboard Donatur</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#26332e]">
              Dashboard Donatur
            </h1>

            <p className="mt-1 text-xs text-[#89958d]">
              Ringkasan aktivitas dan program donasi.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <p className="text-xs text-[#89958d]">{currentDate}</p>

            <Link
              href="/dashboard/donatur/profil"
              title="Pengaturan Profil"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dce9df] text-xs font-bold text-[#174f40] transition hover:ring-2 hover:ring-[#a8cbb9]"
            >
              {avatarInitials || 'D'}
            </Link>
          </div>
        </header>

        <section className="rounded-2xl bg-[#e8f1e9] px-6 py-7 shadow-sm lg:px-8">
          <p className="text-[10px] font-bold tracking-[0.15em] text-[#39705b]">
            DASHBOARD DONATUR
          </p>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#263b32]">
            Assalamu’alaikum, {displayName} 👋
          </h2>

          <p className="mt-3 text-sm text-[#718078]">
            Terima kasih telah menjadi bagian dari kebaikan. Yuk, lanjutkan
            berbagi hari ini.
          </p>
        </section>

        <section className="mt-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#26332e]">
              Program Donasi
            </h2>

            <Link
              href="/dashboard/donatur/program"
              className="text-xs font-semibold text-[#174f40] hover:underline"
            >
              Lihat semua →
            </Link>
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              Gagal mengambil data program donasi.
            </div>
          ) : displayPrograms.length === 0 ? (
            <div className="rounded-xl border border-[#e3eae3] bg-white p-8 text-center">
              <p className="text-sm text-[#68766e]">
                Belum ada program donasi yang tersedia.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {displayPrograms.map((program) => (
                <article
                  key={program.id}
                  className="flex flex-col rounded-xl border border-[#e8eee7] bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div
                    className={`flex h-[110px] items-end rounded-lg p-4 ${
                      categoryStyles[program.category] ||
                      'bg-gradient-to-br from-[#dce9df] to-[#c4d8cb]'
                    }`}
                  >
                    <span className="text-sm font-extrabold uppercase tracking-wide text-[#174f40]">
                      {program.category}
                    </span>
                  </div>

                  <div className="mt-4">
                    <span className="inline-flex rounded-full bg-[#edf4ee] px-3 py-1 text-[10px] font-semibold text-[#39705b]">
                      {categoryLabels[program.category] ||
                        program.category}
                    </span>

                    <h3 className="mt-3 text-sm font-bold text-[#26332e]">
                      {program.name}
                    </h3>

                    <p className="mt-2 min-h-[36px] text-xs leading-5 text-[#89958d]">
                      {program.description ||
                        'Belum ada deskripsi program.'}
                    </p>
                  </div>

                  <Link
                    href={`/dashboard/donatur/program/${program.id}`}
                    className="mt-4 block rounded-lg bg-[#123d32] px-4 py-3 text-center text-xs font-semibold text-white transition hover:bg-[#205044]"
                  >
                    Lihat Detail
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-[#e8eee7] bg-white p-5 shadow-sm sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-bold text-[#26332e]">
              Aktivitas Donasi
            </h2>

            <p className="mt-2 text-xs text-[#89958d]">
              Akses riwayat transaksi dan pantau aktivitas donasi kamu.
            </p>
          </div>

          <Link
            href="/dashboard/donatur/riwayat"
            className="rounded-lg border border-[#dce5dc] px-4 py-3 text-center text-xs font-semibold text-[#345747] transition hover:bg-[#f4f8f3]"
          >
            Buka Riwayat Donasi
          </Link>
        </section>
      </section>
    </main>
  )
}
