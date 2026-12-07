
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LogoutButton from '@/app/logout-button'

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
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'donatur') {
    redirect('/dashboard')
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-green-700">
          Dashboard Donatur
        </h1>

        <p className="mt-3 text-gray-600">
          Selamat datang di Amanah-ZIS!
        </p>

        <div className="mt-8 rounded-xl bg-white p-6 shadow">
          <h2 className="text-xl font-semibold">
            Informasi Akun
          </h2>

          <p className="mt-3 text-gray-600">
            Email: {user.email}
          </p>

          <p className="mt-2 text-gray-600">
            Role: Donatur
          </p>
        </div>

        <LogoutButton />
      </div>
    </main>
  )
}
