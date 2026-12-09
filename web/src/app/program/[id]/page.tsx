
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'
import DonationForm from './donation-form'

type Props = {
  params: Promise<{ id: string }>
}

const categoryColors: Record<string, string> = {
  zakat: 'from-[#b9d7c3] to-[#9fc4ad]',
  infak: 'from-[#e9d8ae] to-[#d9c38f]',
  sedekah: 'from-[#c3dce3] to-[#a9cbd5]',
  wakaf: 'from-[#d8c8e8] to-[#c3addb]',
}

export default async function ProgramDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: program, error } = await supabase
    .from('programs')
    .select('id, name, description, category, created_at')
    .eq('id', id)
    .single()

  if (error || !program) {
    notFound()
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let isDonatur = false

  if (user) {
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    isDonatur = profile?.role === 'donatur'
  }

  const category = program.category.toLowerCase()
  const heroColor =
    categoryColors[category] ?? 'from-[#cbdccf] to-[#b4cbb9]'

  return (
    <main className="min-h-screen bg-[#f4f7f1] text-[#202b25]">
      <SiteHeader activePage="program" />

      <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <div className="mb-6 text-xs text-[#89938c]">
          <Link href="/program" className="hover:text-[#174f40]">
            Program
          </Link>
          <span className="mx-2">/</span>
          <span>{program.name}</span>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[1.65fr_1fr]">
          <div>
            <div
              className={`flex min-h-[220px] items-end rounded-xl bg-gradient-to-br ${heroColor} p-6 sm:min-h-[260px] sm:p-8`}
            >
              <h2 className="text-2xl font-bold uppercase tracking-wide text-[#174f40]">
                {program.name}
              </h2>
            </div>

            <div className="mt-4">
              <span className="inline-flex rounded-full bg-[#e6f0e8] px-3 py-1 text-[10px] font-semibold capitalize text-[#38725e]">
                {program.category}
              </span>

              <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                {program.name}
              </h1>

              <p className="mt-4 text-sm leading-7 text-[#78837b]">
                {program.description ||
                  'Program ini hadir untuk membantu masyarakat yang membutuhkan melalui pengelolaan dana ZIS secara amanah dan transparan.'}
              </p>
            </div>

            <div className="mt-7">
              <h2 className="text-base font-bold">Tentang program</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#78837b]">
                Setiap dukungan dikelola melalui proses pencatatan dan
                penyaluran yang dapat dipantau melalui ringkasan transparansi.
                Amanah-ZIS berkomitmen menjaga keamanan data dan kepercayaan
                setiap donatur.
              </p>
            </div>
          </div>

          <aside className="rounded-2xl border border-[#e5eae3] bg-white p-5 shadow-sm sm:p-6">
            <span className="inline-flex rounded-full bg-[#e6f2e9] px-3 py-1 text-[10px] font-semibold text-[#38725e]">
              Program aktif
            </span>

            <h2 className="mt-4 text-base font-bold">
              Dukung program ini
            </h2>

            <p className="mt-2 text-xs text-[#89938c]">
              Pilih nominal dan lanjutkan proses donasi.
            </p>

            {isDonatur ? (
              <DonationForm
                programId={program.id}
                defaultType={
                  ['zakat', 'infak', 'sedekah', 'wakaf'].includes(category)
                    ? category
                    : 'infak'
                }
              />
            ) : (
              <div className="mt-6 rounded-xl bg-[#f4f7f1] p-5">
                <p className="text-sm leading-6 text-[#59645d]">
                  {user
                    ? 'Silakan masuk menggunakan akun donatur untuk memberikan dukungan.'
                    : 'Masuk atau buat akun terlebih dahulu untuk melanjutkan donasi.'}
                </p>

                <Link
                  href="/login"
                  className="mt-4 flex w-full justify-center rounded-lg bg-[#174f40] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103d31]"
                >
                  Masuk untuk Berdonasi
                </Link>

                {!user && (
                  <Link
                    href="/register"
                    className="mt-3 block text-center text-xs font-semibold text-[#174f40] hover:underline"
                  >
                    Belum punya akun? Daftar
                  </Link>
                )}
              </div>
            )}

            <p className="mt-5 text-[10px] leading-5 text-[#9aa39c]">
              Donasi pada prototipe ini dicatat sebagai simulasi, bukan
              pembayaran online.
            </p>
          </aside>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
