
import DonationForm from '../../donasi/[id]/donation-form'
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import DonaturSidebar from '@/components/donatur-sidebar'

type Props = {
  params: Promise<{ id: string }>
}

export default async function DetailProgramDonatur({ params }: Props) {
  const { id } = await params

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

  const { data: program, error } = await supabase
    .from('programs')
    .select('id, name, description, category, created_at')
    .eq('id', id)
    .single()

  if (error || !program) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-[#f4f8f3] lg:flex">
      <DonaturSidebar activePage="program" />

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
            <Link
              href="/dashboard/donatur/program"
              className="hover:text-[#174f40]"
            >
              Program Donasi
            </Link>
            <span>/</span>
            <span>Detail Program</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#26332e]">
            Detail Program Donasi
          </h1>

          <p className="mt-1 text-xs text-[#89958d]">
            Informasi program dan formulir penyaluran donasi.
          </p>
        </header>

        <Link
          href="/dashboard/donatur/program"
          className="inline-flex items-center text-sm font-semibold text-[#174f40] hover:underline"
        >
          ← Kembali ke Program Donasi
        </Link>

        <section className="mt-6 rounded-2xl border border-[#e8eee7] bg-white p-6 shadow-sm lg:p-8">
          <span className="inline-flex rounded-full bg-[#edf4ee] px-3 py-1 text-xs font-semibold capitalize text-[#39705b]">
            {program.category}
          </span>

          <h2 className="mt-5 text-2xl font-bold text-[#26332e]">
            {program.name}
          </h2>

          <p className="mt-4 text-sm leading-7 text-[#718078]">
            {program.description || 'Belum ada deskripsi program.'}
          </p>

          <div className="mt-8 rounded-xl bg-[#e8f1e9] p-5">
            <h3 className="font-semibold text-[#174f40]">
              Salurkan Kebaikanmu
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#557264]">
              Kamu dapat berpartisipasi dalam program ini melalui
              layanan donasi Amanah-ZIS.
            </p>
          </div>

          <DonationForm programId={program.id} />

          <div className="mt-8 border-t border-[#edf1ed] pt-5">
            <p className="text-xs text-[#89958d]">
              Program dibuat pada
            </p>

            <p className="mt-1 text-sm font-medium text-[#45564c]">
              {new Date(program.created_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </section>
      </section>
    </main>
  )
}
