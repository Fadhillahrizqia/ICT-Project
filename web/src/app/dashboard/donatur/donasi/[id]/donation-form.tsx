
'use client'

import { useState } from 'react'

type Props = {
  programId: string
}

export default function DonationForm({ programId }: Props) {
  const [type, setType] = useState('infak')
  const [amount, setAmount] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')

    const nominal = Number(amount)

    if (!Number.isSafeInteger(nominal) || nominal <= 0) {
      setMessage('Nominal donasi harus berupa angka positif yang valid.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          programId,
          type,
          amount: nominal,
          isAnonymous,
        }),
      })

      const result = await response.json()

      setMessage(result.message || 'Terjadi kesalahan.')

      if (response.ok) {
        setAmount('')
        setIsAnonymous(false)
      }
    } catch {
      setMessage('Tidak dapat terhubung ke server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5 border-t pt-8">
      <h3 className="text-xl font-bold text-gray-800">
        Formulir Donasi
      </h3>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Jenis Donasi
        </label>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-3"
        >
          <option value="zakat">Zakat</option>
          <option value="infak">Infak</option>
          <option value="sedekah">Sedekah</option>
          <option value="wakaf">Wakaf</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Nominal Donasi (Rp)
        </label>

        <input
          type="number"
          min="1"
          step="1"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Contoh: 50000"
          className="w-full rounded-lg border border-gray-300 px-4 py-3"
        />
      </div>

      <label className="flex items-center gap-3 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="h-4 w-4"
        />
        Sembunyikan identitas saya (donasi anonim)
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-green-700 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
      >
        {loading ? 'Memproses...' : 'Kirim Donasi'}
      </button>

      {message && (
        <p className="text-sm text-gray-700" role="status">
          {message}
        </p>
      )}
    </form>
  )
}
