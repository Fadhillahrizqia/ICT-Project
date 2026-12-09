
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import DonaturSidebar from '@/components/donatur-sidebar'

type PageProps = {
  searchParams: Promise<{ status?: string }>
}

export default async function KendaliDataPage({
  searchParams,
}: PageProps) {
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

  const { data: requests } = await supabase
    .from('data_requests')
    .select('id, type, status, requested_at, processed_at')
    .eq('user_id', user.id)
    .order('requested_at', { ascending: false })

  const { status } = await searchParams

  const initials = (user.email ?? 'D')
    .slice(0, 2)
    .toUpperCase()

  async function submitRequest(formData: FormData) {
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

    const type = String(formData.get('type') ?? '')

    if (type !== 'export' && type !== 'delete') {
      redirect('/dashboard/donatur/kendali-data?status=invalid')
    }

    const { data: request, error } = await supabase
      .from('data_requests')
      .insert({
        user_id: user.id,
        type,
      })
      .select('id')
      .single()

    if (error || !request) {
        console.error('DATA_REQUEST_INSERT_ERROR:', error)
        redirect('/dashboard/donatur/kendali-data?status=error')
    }

    const admin = createAdminClient()

    const { error: auditError } = await admin
      .from('audit_logs')
      .insert({
        actor_id: user.id,
        action:
          type === 'export'
            ? 'data_export_requested'
            : 'data_deletion_requested',
        object_type: 'data_request',
        object_id: request.id,
      })

    if (auditError) {
      redirect('/dashboard/donatur/kendali-data?status=audit-warning')
    }

    redirect('/dashboard/donatur/kendali-data?status=submitted')
  }

  const statusMessage: Record<string, string> = {
    submitted: 'Permintaan berhasil diajukan dan menunggu peninjauan admin.',
    error: 'Permintaan gagal disimpan. Silakan coba kembali.',
    invalid: 'Jenis permintaan tidak valid.',
    'audit-warning':
      'Permintaan sudah tersimpan, tetapi pencatatan audit mengalami kendala. Silakan hubungi admin.',
  }

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  const getTypeLabel = (type: string) => {
    if (type === 'export') return 'Ekspor data'
    if (type === 'delete') return 'Penghapusan data'
    return type
  }

  const getStatusStyle = (value: string) => {
    if (value === 'pending') {
      return 'bg-[#fff4df] text-[#a66b16]'
    }

    if (value === 'done') {
      return 'bg-[#e5f3e9] text-[#286044]'
    }

    return 'bg-[#fbeaea] text-[#a84343]'
  }

  const getStatusLabel = (value: string) => {
    if (value === 'pending') return 'Menunggu'
    if (value === 'done') return 'Selesai'
    if (value === 'rejected') return 'Ditolak'
    return value
  }

  return (
    <main className="min-h-screen bg-[#f4f8f3] lg:flex">
      <DonaturSidebar activePage="kendali-data" />

      <section className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-[#7a887e]">
                Amanah-ZIS / Dashboard / Kendali Data
              </p>

              <h1 className="mt-2 text-2xl font-bold text-[#1c2923]">
                Kendali Data Pribadi
              </h1>

              <p className="mt-2 text-sm text-[#718077]">
                Kelola hak akses, ekspor, dan permintaan penghapusan data.
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#dce9df] text-sm font-bold text-[#174f40]">
              {initials}
            </div>
          </div>

          {status && statusMessage[status] && (
            <div className="mb-6 rounded-xl border border-[#dce5dc] bg-white px-5 py-4 text-sm text-[#365b47]">
              {statusMessage[status]}
            </div>
          )}

          <div className="rounded-2xl border border-[#eaf1ec] bg-[#eaf1ec] p-7">
            <p className="text-xs font-bold tracking-[0.18em] text-[#547665]">
              DATA SOVEREIGNTY
            </p>

            <h2 className="mt-3 text-2xl font-bold text-[#1c392d]">
              Data pribadi tetap dalam kendalimu.
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#52685a]">
              Kamu dapat mengajukan ekspor atau penghapusan data.
              Setiap permintaan akan dicatat dan diproses sesuai kebijakan.
            </p>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#e5ece4] bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf1ec] text-2xl text-[#174f40]">
                ⇩
              </div>

              <h2 className="mt-5 text-lg font-bold text-[#24352b]">
                Ekspor data
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#7a887e]">
                Ajukan salinan informasi akun dan data terkait yang dapat
                diekspor.
              </p>

              <form action={submitRequest}>
                <input type="hidden" name="type" value="export" />

                <button
                  type="submit"
                  className="mt-6 rounded-lg bg-[#174f40] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103d31]"
                >
                  Ajukan Ekspor Data
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-[#e5ece4] bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fbeaea] text-2xl text-[#a84343]">
                ⌫
              </div>

              <h2 className="mt-5 text-lg font-bold text-[#24352b]">
                Penghapusan data
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#7a887e]">
                Ajukan penghapusan data pribadi. Permintaan akan ditinjau
                sebelum diproses.
              </p>

              <form action={submitRequest}>
                <input type="hidden" name="type" value="delete" />

                <button
                  type="submit"
                  className="mt-6 rounded-lg border border-[#dce5dc] px-5 py-3 text-sm font-semibold text-[#174f40] transition hover:bg-[#edf4ef]"
                >
                  Ajukan Penghapusan
                </button>
              </form>
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-[#e5ece4] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#24352b]">
              Status permintaan
            </h2>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e8eee7] text-xs text-[#89958d]">
                    <th className="px-4 py-4 font-semibold">JENIS</th>
                    <th className="px-4 py-4 font-semibold">
                      TANGGAL PENGAJUAN
                    </th>
                    <th className="px-4 py-4 font-semibold">STATUS</th>
                    <th className="px-4 py-4 font-semibold">AKSI</th>
                  </tr>
                </thead>

                <tbody>
                  {requests && requests.length > 0 ? (
                    requests.map((request) => (
                      <tr
                        key={request.id}
                        className="border-b border-[#f0f3ef] last:border-0"
                      >
                        <td className="px-4 py-4 font-medium text-[#35483c]">
                          {getTypeLabel(request.type)}
                        </td>

                        <td className="px-4 py-4 text-[#718077]">
                          {formatDate(request.requested_at)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(request.status)}`}
                          >
                            {getStatusLabel(request.status)}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-[#89958d]">
                          {request.processed_at
                            ? `Diproses ${formatDate(request.processed_at)}`
                            : '—'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-10 text-center text-sm text-[#89958d]"
                      >
                        Belum ada permintaan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6">
            <Link
              href="/dashboard/donatur/profil"
              className="text-sm font-semibold text-[#174f40] hover:underline"
            >
              ← Kembali ke Profil dan Privasi
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
