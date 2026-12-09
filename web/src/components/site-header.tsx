
import Link from 'next/link'

type SiteHeaderProps = {
  activePage?: 'beranda' | 'program' | 'transparansi'
}

export default function SiteHeader({
  activePage,
}: SiteHeaderProps) {
  const navClass = (page: SiteHeaderProps['activePage']) =>
    activePage === page
      ? 'text-[#174f40]'
      : 'text-[#59645d] hover:text-[#174f40]'

  return (
    <header className="border-b border-[#e8eee7] bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#174f40] text-lg font-bold text-white">
            A
          </div>
          <span className="text-lg font-bold tracking-tight text-[#1c2923]">
            Amanah-ZIS
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
          <Link href="/" className={navClass('beranda')}>
            Beranda
          </Link>
          <Link href="/program" className={navClass('program')}>
            Program
          </Link>
          <Link
            href="/transparansi"
            className={navClass('transparansi')}
          >
            Transparansi
          </Link>
          <Link
            href="/#keunggulan"
            className="text-[#59645d] hover:text-[#174f40]"
          >
            Tentang Kami
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-lg border border-[#dce5dc] px-5 py-2.5 text-sm font-semibold text-[#26372e] sm:inline-flex"
          >
            Masuk
          </Link>
          <Link
            href="/program"
            className="rounded-lg bg-[#174f40] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103d31]"
          >
            Mulai Berdonasi
          </Link>
        </div>
      </div>
    </header>
  )
}
