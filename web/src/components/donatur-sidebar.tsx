import Link from 'next/link'
import LogoutButton from '@/app/logout-button'

type DonaturSidebarProps = {
  activePage?:
    | 'dashboard'
    | 'program'
    | 'riwayat'
    | 'transparansi'
    | 'profil'
    | 'kendali-data'
}

export default function DonaturSidebar({
  activePage = 'dashboard',
}: DonaturSidebarProps) {
  const menuClass = (page: DonaturSidebarProps['activePage']) =>
    `block rounded-lg px-4 py-3 text-sm transition ${
      activePage === page
        ? 'bg-[#286052] font-semibold text-white'
        : 'text-[#d0ded6] hover:bg-[#205044]'
    }`

  return (
    <aside className="flex w-full flex-col bg-[#123d32] px-6 py-7 text-white lg:sticky lg:top-0 lg:h-screen lg:w-[240px] lg:shrink-0">
      <Link href="/dashboard/donatur" className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4f1e8] text-xl font-bold text-[#123d32]">
          A
        </div>
        <span className="text-lg font-bold tracking-tight">
          Amanah-ZIS
        </span>
      </Link>

      <div className="mt-12">
        <p className="mb-3 text-[10px] font-bold tracking-[0.15em] text-[#a9c2b5]">
          MENU UTAMA
        </p>

        <nav className="space-y-1">
          <Link
            href="/dashboard/donatur"
            className={menuClass('dashboard')}
          >
            Dashboard
          </Link>

          <Link
            href="/dashboard/donatur/program"
            className={menuClass('program')}
          >
            Program Donasi
          </Link>

          <Link
            href="/dashboard/donatur/riwayat"
            className={menuClass('riwayat')}
          >
            Riwayat Donasi
          </Link>

          <Link
            href="/dashboard/donatur/transparansi"
            className={menuClass('transparansi')}
          >
            Transparansi
          </Link>

          <Link
            href="/dashboard/donatur/kendali-data"
            className={menuClass('kendali-data')}
          >
            Kendali Data
          </Link>
        </nav>
      </div>

      <div className="mt-8">
        <p className="mb-3 text-[10px] font-bold tracking-[0.15em] text-[#a9c2b5]">
          AKUN
        </p>

        <nav className="space-y-1">
          <Link
            href="/dashboard/donatur/profil"
            className={menuClass('profil')}
          >
            Pengaturan Profil
          </Link>

          <LogoutButton />
        </nav>
      </div>
    </aside>
  )
}