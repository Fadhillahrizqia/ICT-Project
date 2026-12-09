import DonationForm from './donation-form'
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import LogoutButton from '@/app/logout-button'

type Props = {
  params: Promise<{ id: string }>
}

export default async function DetailDonasi({ params }: Props) {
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
    <main className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <h1 className="text-2xl font-bold text-green-700">
            Amanah-ZIS
          </h1>

          <LogoutButton />
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link
          href="/dashboard/donatur"
          className="text-sm font-medium text-green-700 hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <section className="mt-6 rounded-2xl border bg-white p-8 shadow-sm">
          <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium capitalize text-green-700">
            {program.category}
          </span>

          <h2 className="mt-5 text-3xl font-bold text-gray-800">
            {program.name}
          </h2>

          <p className="mt-5 leading-7 text-gray-600">
            {program.description || 'Belum ada deskripsi program.'}
          </p>

          <div className="mt-8 rounded-xl bg-green-50 p-5">
            <h3 className="font-semibold text-green-800">
              Salurkan Kebaikanmu
            </h3>

            <p className="mt-2 text-sm leading-6 text-green-700">
              Kamu dapat berpartisipasi dalam program ini melalui
              layanan donasi Amanah-ZIS.
            </p>
          </div>

          <DonationForm programId={program.id} />

          <div className="mt-8">
            <p className="text-sm text-gray-500">
              Program dibuat pada
            </p>

            <p className="mt-1 font-medium text-gray-700">
              {new Date(program.created_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
