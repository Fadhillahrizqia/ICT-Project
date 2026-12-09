
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile, error } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (error || !profile) {
    return <p>Profil pengguna tidak ditemukan.</p>
  }

  if (profile.role === 'donatur') {
    redirect('/dashboard/donatur')
  }

  if (profile.role === 'amil') {
    redirect('/dashboard/amil')
  }

  if (profile.role === 'admin') {
    redirect('/dashboard/admin')
  }

  redirect('/login')
}
