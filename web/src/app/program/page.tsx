
import { createClient } from '@/lib/supabase/server'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'
import ProgramList from './program-list'

export default async function ProgramPage() {
  const supabase = await createClient()

  const { data: programs } = await supabase
    .from('programs')
    .select('id, name, description, category')
    .order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-[#f4f7f1] text-[#1c2923]">
      <SiteHeader activePage="program" />

      <section className="mx-auto max-w-7xl px-6 pb-16 pt-14 lg:px-10">
        <div className="mb-9">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#38725e]">
            Salurkan Kebaikan
          </p>

          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-[#202b25] sm:text-4xl">
            Temukan program yang ingin kamu dukung.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#69756d]">
            Pilih program kebaikan yang sesuai dengan niatmu. Setiap kontribusi
            yang diberikan akan dikelola dengan amanah dan transparan.
          </p>
        </div>

        <ProgramList programs={programs ?? []} />
      </section>

      <SiteFooter />
    </main>
  )
}
