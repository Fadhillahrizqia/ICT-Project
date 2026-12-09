
'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

type Program = {
  id: string
  name: string
  description: string | null
  category: string
}

type Props = {
  programs: Program[]
  detailBasePath?: string
}

const categoryStyles: Record<string, string> = {
  zakat: 'from-[#D8E7DC] to-[#A9C5B2]',
  infak: 'from-[#F0E4C7] to-[#C9B078]',
  sedekah: 'from-[#DCE8ED] to-[#91B0BD]',
  wakaf: 'from-[#D8C8E8] to-[#C3ADDB]',
}

const categoryLabels: Record<string, string> = {
  zakat: 'ZAKAT',
  infak: 'PENDIDIKAN',
  sedekah: 'KEMANUSIAAN',
  wakaf: 'WAKAF',
}

const categoryDescriptions: Record<string, string> = {
  zakat:
    'Salurkan zakat penghasilan untuk mendukung penerima manfaat yang berhak.',
  infak:
    'Dukung akses pendidikan dan kebutuhan belajar generasi muda.',
  sedekah:
    'Bantu masyarakat terdampak dan kelompok rentan.',
}

export default function ProgramList({
  programs,
  detailBasePath = '/program',
}: Props) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('semua')

  const categories = [
    'semua',
    ...Array.from(new Set(programs.map((p) => p.category.toLowerCase()))),
  ]

  const filteredPrograms = useMemo(() => {
    return programs.filter((program) => {
      const matchesSearch =
        program.name.toLowerCase().includes(search.toLowerCase())

      const matchesCategory =
        category === 'semua' ||
        program.category.toLowerCase() === category

      return matchesSearch && matchesCategory
    })
  }, [programs, search, category])

  return (
    <>
      <div className="my-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="⌕  Cari nama program..."
          className="h-[46px] w-full rounded-lg border border-[#DCE3DD] bg-white px-[14px] text-xs text-[#26332E] outline-none transition focus:border-[#1D5B49] sm:w-[330px]"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-[46px] w-full rounded-lg border border-[#DCE3DD] bg-white px-[14px] text-xs text-[#26332E] outline-none focus:border-[#1D5B49] sm:w-[180px]"
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item === 'semua'
                ? 'Semua kategori'
                : item.charAt(0).toUpperCase() + item.slice(1)}
            </option>
          ))}
        </select>

        <span className="text-[11px] text-[#75827B]">
          Menampilkan {filteredPrograms.length} program
        </span>
      </div>

      <div className="grid grid-cols-1 gap-[22px] md:grid-cols-2 lg:grid-cols-3">
        {filteredPrograms.length > 0 ? (
          filteredPrograms.map((program) => {
            const key = program.category.toLowerCase()
            const color =
              categoryStyles[key] ?? 'from-[#D8E7DC] to-[#A9C5B2]'

            const label = categoryLabels[key] ?? key.toUpperCase()

            const description =
              categoryDescriptions[key] ||
              program.description ||
              'Salurkan kebaikanmu melalui program ini.'

            return (
              <article
                key={program.id}
                className="rounded-[14px] border border-[#E5E9E5] bg-white p-[23px] shadow-[0_4px_14px_rgba(25,56,42,0.03)]"
              >
                <div
                  className={`mb-[18px] -mt-[2px] -ml-[2px] -mr-[2px] flex h-[150px] items-end rounded-[11px] bg-gradient-to-br p-4 font-extrabold text-[#123D32] ${color}`}
                >
                  <span className="text-sm">{label}</span>
                </div>

                <span className="inline-flex rounded-full bg-[#EAF2ED] px-[10px] py-[6px] text-[10px] font-bold capitalize text-[#123D32]">
                  {program.category}
                </span>

                <h2 className="mb-2 mt-[14px] text-base font-bold text-[#26332E]">
                  {program.name}
                </h2>

                <p className="text-[11px] leading-[1.7] text-[#68766E]">
                  {description}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-[#75827B]">
                    Program aktif
                  </span>

                  <Link
                    href={`${detailBasePath}/${program.id}`}
                    className="whitespace-nowrap text-[11px] font-bold text-[#123D32] hover:underline"
                  >
                    Lihat detail →
                  </Link>
                </div>
              </article>
            )
          })
        ) : (
          <div className="col-span-full rounded-[14px] border border-dashed border-[#C9D8CD] bg-white p-10 text-center">
            <p className="font-semibold text-[#34483B]">
              Program tidak ditemukan.
            </p>
            <p className="mt-2 text-sm text-[#75827B]">
              Coba gunakan kata kunci atau kategori lainnya.
            </p>
          </div>
        )}
      </div>
    </>
  )
}
