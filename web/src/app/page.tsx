
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'

export default async function Home() {
  const supabase = await createClient()

  const { data: programs } = await supabase
    .from('programs')
    .select('id, name, description, category')
    .order('created_at', { ascending: false })
    .limit(3)

  const programIcons: Record<string, string> = {
    zakat: '✦',
    infak: '▣',
    sedekah: '♡',
    wakaf: '◇',
  }

  return (
    <main className="min-h-screen bg-[#f4f7f1] text-[#1c2923]">
      <SiteHeader activePage="beranda" />

      {/* HERO */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:px-10 lg:py-16">
        <div>
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-[#38725e]">
            Zakat · Infak · Sedekah
          </p>

          <h1 className="max-w-xl text-4xl leading-[1.15] font-bold tracking-tight text-[#202b25] sm:text-5xl lg:text-[54px]">
            Kebaikan yang kamu titipkan, kami jaga dengan amanah.
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-[#69756d]">
            Salurkan ZIS dengan proses yang mudah, data yang terlindungi, dan
            informasi penyaluran yang transparan.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/program"
              className="rounded-lg bg-[#174f40] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103d31]"
            >
              Jelajahi Program →
            </Link>
            <Link
              href="/transparansi"
              className="rounded-lg border border-[#dce5dc] bg-white px-5 py-3 text-sm font-semibold text-[#26372e] hover:bg-[#edf2eb]"
            >
              Lihat Transparansi
            </Link>
          </div>

          <div
            id="keunggulan"
            className="mt-10 grid max-w-md grid-cols-3 gap-5"
          >
            <div>
              <h3 className="text-xl font-bold text-[#174f40]">Aman</h3>
              <p className="mt-1 text-xs text-[#78837b]">
                Privasi terlindungi
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#174f40]">Jelas</h3>
              <p className="mt-1 text-xs text-[#78837b]">
                Laporan transparan
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#174f40]">Mudah</h3>
              <p className="mt-1 text-xs text-[#78837b]">
                Donasi praktis
              </p>
            </div>
          </div>
        </div>

        {/* HERO ILLUSTRATION */}
        <div className="relative min-h-[330px] overflow-hidden rounded-[24px] bg-[#174f40] p-7 text-white sm:min-h-[390px] sm:p-10">
          <div className="absolute -right-16 -top-20 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -right-4 top-10 h-64 w-64 rounded-full border border-white/10" />

          <p className="relative z-10 text-[10px] tracking-[0.22em] text-[#d4e4d8]">
            AMANAH DALAM SETIAP TITIPAN
          </p>

          <div className="absolute bottom-7 left-6 z-10 w-[48%] rounded-2xl bg-white p-5 text-[#24352c] shadow-xl sm:bottom-8 sm:left-8 sm:w-[43%]">
            <span className="inline-block rounded-full bg-[#e8f2eb] px-3 py-1 text-[9px] font-semibold text-[#38725e]">
              Penyaluran terpantau
            </span>
            <p className="mt-3 text-3xl font-bold text-[#174f40]">100%</p>
            <p className="mt-1 text-sm leading-5 text-[#7a857d]">
              Informasi program dapat dipantau secara berkala.
            </p>
          </div>

          <div className="absolute right-5 top-16 z-10 w-[48%] rounded-2xl bg-white p-5 text-[#24352c] shadow-xl sm:right-8 sm:top-20 sm:w-[43%]">
            <p className="text-[10px] text-[#89938c]">Program pilihan</p>
            <h3 className="mt-2 text-sm font-bold leading-5">
              Pendidikan untuk Masa Depan
            </h3>
            <p className="mt-2 text-xs leading-5 text-[#7a857d]">
              Bersama hadirkan akses belajar yang lebih baik.
            </p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#e7ece7]">
              <div className="h-full w-[72%] rounded-full bg-[#174f40]" />
            </div>
            <div className="mt-2 flex justify-between text-[9px] font-semibold">
              <span>72% terkumpul</span>
              <span className="text-[#89938c]">Target</span>
            </div>
          </div>
        </div>
      </section>

      {/* PROGRAM PILIHAN */}
      <section id="program" className="px-6 py-8 pb-14 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#38725e]">
                Pilih Kebaikanmu
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#202b25] sm:text-3xl">
                Program yang membutuhkan dukungan
              </h2>
            </div>

            <Link
              href="/program"
              className="text-xs font-semibold text-[#174f40] hover:underline"
            >
              Lihat semua program →
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {programs && programs.length > 0 ? (
              programs.map((program) => (
                <Link
                  key={program.id}
                  href={`/program/${program.id}`}
                  className="block rounded-2xl border border-[#e5eae3] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf2ec] text-xl text-[#174f40]">
                    {programIcons[program.category?.toLowerCase()] ?? '✦'}
                  </div>

                  <h3 className="mt-5 text-base font-bold text-[#26352c]">
                    {program.name}
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-[#7b857e]">
                    {program.description ||
                      'Mari bersama menebarkan kebaikan melalui program ini.'}
                  </p>
                </Link>
              ))
            ) : (
              <div className="col-span-full rounded-2xl border border-dashed border-[#cbd8cc] bg-white p-8 text-center">
                <p className="font-semibold text-[#34483b]">
                  Belum ada program tersedia.
                </p>
                <p className="mt-2 text-sm text-[#7b857e]">
                  Silakan kunjungi kembali halaman ini nanti.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
