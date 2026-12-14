"use client";

import { useState } from "react";

type Props = {
  programId: string;
  defaultType: string;
};

export default function DonationForm({ programId, defaultType }: Props) {
  const [type, setType] = useState(defaultType);
  const [amount, setAmount] = useState("100000");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    const nominal = Number(amount);

    if (!Number.isSafeInteger(nominal) || nominal <= 0) {
      setMessage("Nominal donasi harus berupa angka positif yang valid.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/donations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          programId,
          type,
          amount: nominal,
          isAnonymous,
        }),
      });

      const result = await response.json();

      setMessage(result.message || "Terjadi kesalahan.");

      if (response.ok) {
        setAmount("100000");
        setIsAnonymous(false);
      }
    } catch {
      setMessage("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-[#1c2923]">
      <div>
        <label className="mb-2 block text-xs font-semibold text-[#1c2923]">
          Jenis donasi
        </label>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full rounded-lg border border-[#dce5dc] bg-white px-4 py-3 text-sm font-medium text-[#1c2923] outline-none focus:border-[#174f40]"
        >
          <option value="zakat" className="bg-white text-[#1c2923]">
            Zakat
          </option>
          <option value="infak" className="bg-white text-[#1c2923]">
            Infak
          </option>
          <option value="sedekah" className="bg-white text-[#1c2923]">
            Sedekah
          </option>
          <option value="wakaf" className="bg-white text-[#1c2923]">
            Wakaf
          </option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold text-[#1c2923]">
          Nominal donasi
        </label>

        <div className="flex items-center rounded-lg border border-[#dce5dc] bg-white px-4 focus-within:border-[#174f40]">
          <span className="text-sm font-medium text-[#59645d]">Rp</span>
          <input
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="w-full bg-white px-2 py-3 text-sm font-medium text-[#1c2923] placeholder-[#89938c] outline-none"
            placeholder="100000"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#dce5dc] bg-white px-4 py-3">
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="h-4 w-4 accent-[#174f40]"
        />
        <span className="text-xs font-medium text-[#59645d]">
          Tampilkan sebagai anonim
        </span>
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#174f40] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103d31] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Memproses..." : "Lanjutkan Donasi"}
      </button>

      {message && (
        <p
          role="status"
          className="rounded-lg bg-[#edf2eb] p-3 text-xs leading-5 text-[#315b46]"
        >
          {message}
        </p>
      )}
    </form>
  );
}
