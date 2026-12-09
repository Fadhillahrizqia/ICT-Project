
import { createClient } from '@/lib/supabase/server'
import { decryptText } from '@/lib/crypto'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import DonaturSidebar from '@/components/donatur-sidebar'

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const donationTypes: Record<string, string> = {
  zakat: 'Zakat',
  infak: 'Infak',
  sedekah: 'Sedekah',
  wakaf: 'Wakaf',
}

export default async function RiwayatDonasiPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'donatur') {
    redirect('/dashboard')
  }

  const { data: donations, error } = await supabase
    .from('donations')
    .select(
      'id, program_id, type, amount_enc, is_anonymous, created_at'
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const programIds = [
    ...new Set((donations || []).map((donation) => donation.program_id)),
  ]

  let programNames = new Map<string, string>()

  if (programIds.length > 0) {
    const { data: programs } = await supabase
      .from('programs')
      .select('id, name')
      .in('id', programIds)

    programNames = new Map(
      (programs || []).map((program) => [
        program.id,
        program.name,
      ])
    )
  }

  const history = (donations || []).map((donation) => {
    let amount = 'Nominal tidak dapat ditampilkan'

    try {
      amount = rupiah.format(
        Number(decryptText(donation.amount_enc))
      )
    } catch {
      amount = 'Gagal membaca nominal'
    }

    return {
      id: donation.id,
      type: donation.type,
      amount,
      isAnonymous: donation.is_anonymous,
      createdAt: donation.created_at,
      programName:
        programNames.get(donation.program_id) ||
        'Program tidak ditemukan',
    }
  })

  return (
    <main className="min-h-screen bg-[#f4f8f3] lg:flex">
      <DonaturSidebar activePage="riwayat" />

      <section className="min-w-0 flex-1 px-6 py-8 lg:px-10 lg:py-9">
        <header className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-xs text-[#89958d]">
            <Link
              href="/dashboard/donatur"
              className="hover:text-[#174f40]"
            >
              Dashboard
            </Link>
            <span>/</span>
            <span>Riwayat Donasi</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#26332e]">
            Riwayat Donasi
          </h1>

          <p className="mt-1 text-xs text-[#89958d]">
            Pantau seluruh transaksi donasi yang pernah kamu lakukan.
          </p>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#e8eee7] bg-white p-5 shadow-sm">
            <p className="text-xs text-[#89958d]">
              Total Transaksi
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#174f40]">
              {history.length}
            </h2>

            <p className="mt-1 text-xs text-[#89958d]">
              Donasi yang tercatat
            </p>
          </div>

          <div className="rounded-xl border border-[#e8eee7] bg-white p-5 shadow-sm">
            <p className="text-xs text-[#89958d]">
              Status Pencatatan
            </p>

            <h2 className="mt-2 text-lg font-bold text-[#174f40]">
              Tercatat
            </h2>

            <p className="mt-1 text-xs text-[#89958d]">
              Sistem donasi simulasi
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-[#e8eee7] bg-white p-5 shadow-sm lg:p-6">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-[#26332e]">
                Aktivitas Donasi
              </h2>

              <p className="mt-1 text-xs text-[#89958d]">
                Daftar transaksi berdasarkan waktu terbaru.
              </p>
            </div>

            <span className="text-xs text-[#89958d]">
              {history.length} transaksi
            </span>
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              Gagal mengambil riwayat donasi. Silakan coba lagi nanti.
            </div>
          ) : history.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#c9d8cd] bg-[#f9fbf8] p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f1e9] text-2xl text-[#39705b]">
                ♡
              </div>

              <h3 className="mt-4 text-base font-bold text-[#26332e]">
                Belum Ada Donasi
              </h3>

              <p className="mt-2 text-sm text-[#89958d]">
                Kamu belum memiliki riwayat transaksi donasi.
                Yuk, mulai berbagi kebaikan.
              </p>

              <Link
                href="/dashboard/donatur/program"
                className="mt-5 inline-flex rounded-lg bg-[#123d32] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#205044]"
              >
                Lihat Program Donasi
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-[#e8eee7] p-5 transition hover:border-[#c9d8cd]"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <span className="inline-flex rounded-full bg-[#edf4ee] px-3 py-1 text-[10px] font-semibold capitalize text-[#39705b]">
                        {donationTypes[item.type] || item.type}
                      </span>

                      <h3 className="mt-3 text-sm font-bold text-[#26332e]">
                        {item.programName}
                      </h3>

                      <p className="mt-2 text-xs text-[#89958d]">
                        {new Date(item.createdAt).toLocaleString('id-ID', {
                          dateStyle: 'long',
                          timeStyle: 'short',
                          timeZone: 'Asia/Jakarta',
                        })}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-base font-bold text-[#174f40]">
                        {item.amount}
                      </p>

                      <span className="mt-2 inline-flex rounded-full bg-[#edf4ee] px-3 py-1 text-[10px] font-medium text-[#39705b]">
                        Tercatat (Simulasi)
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-[#edf1ed] pt-3">
                    <p className="text-xs text-[#89958d]">
                      Identitas donatur:{' '}
                      <span className="font-medium text-[#596b60]">
                        {item.isAnonymous
                          ? 'Disembunyikan'
                          : 'Tidak anonim'}
                      </span>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  )
}
