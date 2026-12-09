
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DonaturSidebar from '@/components/donatur-sidebar'

type Distribution = {
  program_id: string
  program_name: string
  category: string
  jumlah_penyaluran: number
  total_disalurkan: number
}

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)

export default async function TransparansiDonaturPage() {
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

  const { data, error } = await supabase
    .from('public_distribution_summary')
    .select(
      'program_id, program_name, category, jumlah_penyaluran, total_disalurkan'
    )
    .order('program_name', { ascending: true })

  const distributions = (data ?? []) as Distribution[]

  const totalDisalurkan = distributions.reduce(
    (total, item) => total + Number(item.total_disalurkan || 0),
    0
  )

  const totalPenyaluran = distributions.reduce(
    (total, item) => total + Number(item.jumlah_penyaluran || 0),
    0
  )

  return (
    <div className="flex min-h-screen bg-[#f4f7f1] text-[#1c2923]">
      <DonaturSidebar activePage="transparansi" />

      <main className="min-w-0 flex-1 px-6 pt-8 pb-10 lg:px-10">
        <div className="mx-auto max-w-7xl">

          {/* HEADER */}
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#38725e]">
              Laporan Penyaluran
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#202b25]">
              Transparansi Dana
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#69756d]">
              Pantau informasi penyaluran dana ZIS melalui program
              Amanah ZIS secara terbuka dan bertanggung jawab.
            </p>
          </div>

          {/* HERO */}
          <section className="mb-10 rounded-3xl bg-[#174f40] px-7 py-12 text-white md:px-12">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[#d4e4d8]">
              Transparansi Amanah ZIS
            </p>

            <h2 className="max-w-2xl text-3xl font-bold leading-tight md:text-4xl">
              Amanah dalam Mengelola,
              <br />
              Terbuka dalam Menyalurkan
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/75">
              Kami berkomitmen menjaga kepercayaan donatur melalui
              informasi penyaluran dana ZIS yang dapat diakses secara
              terbuka dan bertanggung jawab.
            </p>
          </section>

          {/* RINGKASAN TRANSPARANSI */}
          <section>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#202b25]">
                Ringkasan Transparansi Dana
              </h2>

              <p className="mt-2 text-sm text-[#69756d]">
                Ringkasan dana yang telah disalurkan melalui program
                Amanah ZIS.
              </p>
            </div>

            {error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
                Data transparansi belum dapat dimuat. Silakan coba
                kembali nanti.
              </div>
            ) : (
              <>
                {/* STATISTIK */}
                <div className="grid gap-5 md:grid-cols-3">
                  <div className="rounded-2xl border border-[#e5eae3] bg-white p-7">
                    <p className="text-sm text-[#78837b]">
                      Total Dana Disalurkan
                    </p>

                    <p className="mt-4 text-2xl font-bold text-[#174f40]">
                      {formatRupiah(totalDisalurkan)}
                    </p>

                    <p className="mt-2 text-xs text-[#89938c]">
                      Akumulasi seluruh program
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#e5eae3] bg-white p-7">
                    <p className="text-sm text-[#78837b]">
                      Jumlah Program
                    </p>

                    <p className="mt-4 text-3xl font-bold text-[#174f40]">
                      {distributions.length}
                    </p>

                    <p className="mt-2 text-xs text-[#89938c]">
                      Program dalam laporan transparansi
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#e5eae3] bg-white p-7">
                    <p className="text-sm text-[#78837b]">
                      Jumlah Penyaluran
                    </p>

                    <p className="mt-4 text-3xl font-bold text-[#174f40]">
                      {totalPenyaluran}
                    </p>

                    <p className="mt-2 text-xs text-[#89938c]">
                      Total catatan penyaluran bantuan
                    </p>
                  </div>
                </div>

                {/* TABEL PENYALURAN */}
                <div className="mt-10 overflow-hidden rounded-2xl border border-[#e5eae3] bg-white">
                  <div className="border-b border-[#e5eae3] px-6 py-5">
                    <h3 className="text-xl font-bold text-[#202b25]">
                      Rincian Penyaluran per Program
                    </h3>

                    <p className="mt-1 text-sm text-[#78837b]">
                      Ringkasan dana berdasarkan program penyaluran.
                    </p>
                  </div>

                  {distributions.length === 0 ? (
                    <div className="px-6 py-14 text-center">
                      <p className="font-semibold text-[#59645d]">
                        Belum ada data penyaluran.
                      </p>

                      <p className="mt-2 text-sm text-[#89938c]">
                        Informasi akan ditampilkan setelah terdapat
                        penyaluran dana.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#f4f7f1] text-[#59645d]">
                          <tr>
                            <th className="px-6 py-4 font-semibold">
                              Program
                            </th>
                            <th className="px-6 py-4 font-semibold">
                              Kategori
                            </th>
                            <th className="px-6 py-4 font-semibold">
                              Penyaluran
                            </th>
                            <th className="px-6 py-4 font-semibold">
                              Total Dana
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {distributions.map((item) => (
                            <tr
                              key={item.program_id}
                              className="border-t border-[#e5eae3]"
                            >
                              <td className="px-6 py-5 font-semibold text-[#26352c]">
                                {item.program_name}
                              </td>

                              <td className="px-6 py-5 capitalize text-[#69756d]">
                                {item.category}
                              </td>

                              <td className="px-6 py-5 text-[#69756d]">
                                {item.jumlah_penyaluran} kali
                              </td>

                              <td className="px-6 py-5 font-semibold text-[#174f40]">
                                {formatRupiah(
                                  Number(item.total_disalurkan || 0)
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>

          {/* PRIVASI */}
          <section className="mt-10 rounded-2xl border border-[#dce5dc] bg-[#eaf2ec] p-6">
            <h3 className="font-bold text-[#174f40]">
              Komitmen Privasi Penerima Manfaat
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#59645d]">
              Amanah ZIS menjaga privasi penerima manfaat. Informasi
              yang ditampilkan merupakan ringkasan agregat dan tidak
              mengungkap identitas pribadi penerima bantuan.
            </p>
          </section>

        </div>
      </main>
    </div>
  )
}
