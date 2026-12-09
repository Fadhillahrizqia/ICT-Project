
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DonaturSidebar from '@/components/donatur-sidebar'
import ProgramList from '@/app/program/program-list'

export default async function DonaturProgramPage() {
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

  const { data: programs, error } = await supabase
    .from('programs')
    .select('id, name, description, category')
    .order('created_at', { ascending: false })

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
            <span>Program Donasi</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#26332e]">
            Program Donasi
          </h1>

          <p className="mt-1 text-xs text-[#89958d]">
            Temukan program kebaikan dan pilih program yang ingin kamu dukung.
          </p>
        </header>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            Gagal mengambil data program donasi. Silakan coba lagi nanti.
          </div>
        ) : (
          <ProgramList
            programs={programs ?? []}
            detailBasePath="/dashboard/donatur/program"
          />
        )}
      </section>
    </main>
  )
}
