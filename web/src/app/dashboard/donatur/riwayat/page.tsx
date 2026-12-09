
import { createClient } from '@/lib/supabase/server'
import { decryptText } from '@/lib/crypto'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import LogoutButton from '@/app/logout-button'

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
    <main className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between border-b bg-white px-6 py-4">
        <Link
          href="/dashboard/donatur"
          className="text-xl font-bold text-green-700"
        >
          Amanah-ZIS
        </Link>

        <LogoutButton />
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href="/dashboard/donatur"
          className="text-sm text-green-700 hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-gray-800">
            Riwayat Donasi
          </h1>

          <p className="mt-2 text-gray-600">
            Daftar donasi yang pernah kamu catat melalui Amanah-ZIS.
          </p>
        </div>

        {error ? (
          <div className="mt-8 rounded-lg border border-red-200 bg-red-50 p-5 text-red-700">
            Gagal mengambil riwayat donasi. Silakan coba lagi.
          </div>
        ) : history.length === 0 ? (
          <div className="mt-8 rounded-xl border bg-white p-10 text-center">
            <h2 className="text-lg font-semibold text-gray-800">
              Belum Ada Donasi
            </h2>

            <p className="mt-2 text-gray-500">
              Kamu belum memiliki riwayat donasi.
            </p>

            <Link
              href="/dashboard/donatur"
              className="mt-5 inline-block rounded-lg bg-green-700 px-5 py-3 text-white hover:bg-green-800"
            >
              Lihat Program Donasi
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {history.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                      {item.programName}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {donationTypes[item.type] || item.type}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleString('id-ID', {
                        dateStyle: 'long',
                        timeStyle: 'short',
                        timeZone: 'Asia/Jakarta',
                      })}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-lg font-bold text-green-700">
                      {item.amount}
                    </p>

                    <span className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                      Tercatat (Simulasi)
                    </span>
                  </div>
                </div>

                <div className="mt-4 border-t pt-3 text-sm text-gray-500">
                  Identitas donatur:{' '}
                  {item.isAnonymous
                    ? 'Disembunyikan'
                    : 'Tidak anonim'}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
