"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LogoutButton from "@/app/logout-button";

type Program = {
  id: string;
  name: string;
  category: string;
  description: string | null;
};

type DonationItem = {
  id: string;
  program_name: string;
  type: string;
  amount: number;
  is_anonymous: boolean;
  donor_label: string;
  created_at: string;
};

type DistributionItem = {
  id: string;
  program_name: string;
  amount: number;
  recipient_code: string;
  created_at: string;
};

export default function AmilClient({
  initialPrograms,
  initialDonations,
  initialDistributions,
}: {
  initialPrograms: Program[];
  initialDonations: DonationItem[];
  initialDistributions: DistributionItem[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "ringkasan" | "program" | "donasi" | "penyaluran"
  >("ringkasan");

  // State Form Tambah Program
  const [progName, setProgName] = useState("");
  const [progCategory, setProgCategory] = useState("Zakat - Fakir & Miskin");
  const [progDesc, setProgDesc] = useState("");
  const [loadingProg, setLoadingProg] = useState(false);

  // State Form Catat Penyaluran
  const [distProgramId, setDistProgramId] = useState(
    initialPrograms[0]?.id || "",
  );
  const [distAmount, setDistAmount] = useState("");
  const [recipientCode, setRecipientCode] = useState("");
  const [loadingDist, setLoadingDist] = useState(false);

  const menuClass = (tab: typeof activeTab) =>
    `w-full text-left block rounded-lg px-4 py-3 text-sm transition ${
      activeTab === tab
        ? "bg-[#286052] font-semibold text-white"
        : "text-[#d0ded6] hover:bg-[#205044]"
    }`;

  async function handleCreateProgram(e: React.FormEvent) {
    e.preventDefault();
    setLoadingProg(true);
    const res = await fetch("/api/amil", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_program",
        name: progName,
        category: progCategory,
        description: progDesc,
      }),
    });
    const data = await res.json();
    setLoadingProg(false);

    if (!res.ok) return alert(data.error);
    alert("Program ZISWAF berhasil ditambahkan!");
    setProgName("");
    setProgDesc("");
    router.refresh();
  }

  async function handleCreateDistribution(e: React.FormEvent) {
    e.preventDefault();
    setLoadingDist(true);
    const res = await fetch("/api/amil", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_distribution",
        program_id: distProgramId,
        amount: Number(distAmount),
        recipient_code: recipientCode,
      }),
    });
    const data = await res.json();
    setLoadingDist(false);

    if (!res.ok) return alert(data.error);
    alert("Catatan penyaluran berhasil disimpan!");
    setDistAmount("");
    setRecipientCode("");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8f7] lg:flex-row">
      {/* Sidebar Amil sesuai gaya DonaturSidebar */}
      <aside className="flex w-full flex-col bg-[#123d32] px-6 py-7 text-white lg:sticky lg:top-0 lg:h-screen lg:w-[240px] lg:shrink-0">
        <Link href="/dashboard/amil" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4f1e8] text-xl font-bold text-[#123d32]">
            A
          </div>
          <span className="text-lg font-bold tracking-tight">Amanah-ZIS</span>
        </Link>

        <div className="mt-12">
          <p className="mb-3 text-[10px] font-bold tracking-[0.15em] text-[#a9c2b5]">
            MENU AMIL
          </p>
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab("ringkasan")}
              className={menuClass("ringkasan")}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("program")}
              className={menuClass("program")}
            >
              Kelola Program
            </button>
            <button
              onClick={() => setActiveTab("donasi")}
              className={menuClass("donasi")}
            >
              Data Donasi
            </button>
            <button
              onClick={() => setActiveTab("penyaluran")}
              className={menuClass("penyaluran")}
            >
              Penyaluran
            </button>
            <Link
              href="/transparansi"
              className="block rounded-lg px-4 py-3 text-sm text-[#d0ded6] transition hover:bg-[#205044]"
            >
              Transparansi Publik
            </Link>
          </nav>
        </div>

        <div className="mt-auto pt-8">
          <p className="mb-3 text-[10px] font-bold tracking-[0.15em] text-[#a9c2b5]">
            AKUN
          </p>
          <LogoutButton />
        </div>
      </aside>

      {/* Konten Utama */}
      <main className="flex-1 p-6 lg:p-10">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Header */}
          <div>
            <p className="text-xs text-gray-400">Amanah-ZIS / Panel Amil</p>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard Amil</h1>
            <p className="text-sm text-gray-500">
              Ringkasan pengelolaan program ZISWAF dan penyaluran amanah.
            </p>
          </div>

          {/* Banner Selamat Bekerja sesuai Figma */}
          <div className="rounded-2xl border border-[#dce8e2] bg-[#eaf2ee] p-6">
            <p className="text-[11px] font-bold tracking-wider text-[#123d32] uppercase">
              DASHBOARD AMIL
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Selamat bekerja, Amil.
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Kelola program, pantau catatan donasi (identitas donatur anonim
              disamarkan otomatis), dan dokumentasikan penyaluran dengan kode
              samaran penerima.
            </p>
          </div>

          {/* 3 Kartu Statistik sesuai Figma */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
              <p className="text-xs text-gray-500">Program dikelola</p>
              <p className="mt-1 text-3xl font-extrabold text-[#123d32]">
                {String(initialPrograms.length).padStart(2, "0")}
              </p>
              <p className="mt-1 text-[11px] text-gray-400">
                Program ZISWAF aktif
              </p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
              <p className="text-xs text-gray-500">Catatan donasi</p>
              <p className="mt-1 text-3xl font-extrabold text-[#123d32]">
                {String(initialDonations.length).padStart(2, "0")}
              </p>
              <p className="mt-1 text-[11px] text-gray-400">
                Terdekripsi via view amil
              </p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
              <p className="text-xs text-gray-500">Penyaluran tercatat</p>
              <p className="mt-1 text-3xl font-extrabold text-[#123d32]">
                {String(initialDistributions.length).padStart(2, "0")}
              </p>
              <p className="mt-1 text-[11px] text-gray-400">
                Distribusi berkode samaran
              </p>
            </div>
          </div>

          {/* TAB RINGKASAN */}
          {activeTab === "ringkasan" && (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-xs lg:col-span-2">
                <h3 className="font-bold text-gray-900">
                  Aktivitas donasi terbaru
                </h3>
                <p className="mb-4 text-xs text-gray-400">
                  Diambil melalui amil_donation_view (FR-10)
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                      <tr>
                        <th className="px-3 py-2.5">Program</th>
                        <th className="px-3 py-2.5">Jenis</th>
                        <th className="px-3 py-2.5">Identitas</th>
                        <th className="px-3 py-2.5">Nominal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {initialDonations.slice(0, 5).map((d) => (
                        <tr key={d.id}>
                          <td className="px-3 py-3 font-medium text-gray-900">
                            {d.program_name}
                          </td>
                          <td className="px-3 py-3 capitalize text-gray-600">
                            {d.type}
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                d.is_anonymous
                                  ? "bg-amber-50 text-amber-800"
                                  : "bg-emerald-50 text-[#123d32]"
                              }`}
                            >
                              {d.donor_label}
                            </span>
                          </td>
                          <td className="px-3 py-3 font-semibold text-gray-900">
                            Rp {d.amount.toLocaleString("id-ID")}
                          </td>
                        </tr>
                      ))}
                      {initialDonations.length === 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-3 py-6 text-center text-xs text-gray-400"
                          >
                            Belum ada data donasi masuk.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Akses Cepat sesuai Figma */}
              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-xs">
                <h3 className="mb-4 font-bold text-gray-900">Akses cepat</h3>
                <div className="space-y-2.5">
                  <button
                    onClick={() => setActiveTab("program")}
                    className="w-full rounded-lg bg-[#eaf2ee] px-4 py-3 text-left text-sm font-medium text-[#123d32] hover:bg-[#dce8e2]"
                  >
                    + Tambah Program
                  </button>
                  <button
                    onClick={() => setActiveTab("donasi")}
                    className="w-full rounded-lg bg-[#eaf2ee] px-4 py-3 text-left text-sm font-medium text-[#123d32] hover:bg-[#dce8e2]"
                  >
                    Lihat Semua Donasi
                  </button>
                  <button
                    onClick={() => setActiveTab("penyaluran")}
                    className="w-full rounded-lg bg-[#eaf2ee] px-4 py-3 text-left text-sm font-medium text-[#123d32] hover:bg-[#dce8e2]"
                  >
                    Catat Penyaluran
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB KELOLA PROGRAM (FR-09) */}
          {activeTab === "program" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <form
                onSubmit={handleCreateProgram}
                className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-xs"
              >
                <h3 className="font-bold text-gray-900">
                  Tambah Program ZISWAF Baru
                </h3>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Nama Program
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Zakat Maal Asnaf Fakir"
                    value={progName}
                    onChange={(e) => setProgName(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Golongan Asnaf (Zakat) / Kategori Sasaran
                  </label>
                  <select
                    value={progCategory}
                    onChange={(e) => setProgCategory(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm"
                  >
                    <option value="Zakat - Fakir & Miskin">
                      Zakat - Fakir & Miskin (QS. At-Taubah: 60)
                    </option>
                    <option value="Zakat - Gharimin & Fisabilillah">
                      Zakat - Gharimin & Fisabilillah
                    </option>
                    <option value="Zakat - Ibnu Sabil & Muallaf">
                      Zakat - Ibnu Sabil & Muallaf
                    </option>
                    <option value="Infak - Anak Yatim & Dhuafa">
                      Infak - Anak Yatim & Dhuafa (QS. Al-Baqarah: 215)
                    </option>
                    <option value="Sedekah - Kemanusiaan">
                      Sedekah - Kemanusiaan
                    </option>
                    <option value="Wakaf - Produktif & Pendidikan">
                      Wakaf - Produktif & Pendidikan
                    </option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tujuan dan sasaran penyaluran program..."
                    value={progDesc}
                    onChange={(e) => setProgDesc(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loadingProg}
                  className="rounded-lg bg-[#123d32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1a5244] disabled:opacity-50"
                >
                  {loadingProg ? "Menyimpan..." : "Simpan Program"}
                </button>
              </form>

              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-xs">
                <h3 className="mb-4 font-bold text-gray-900">
                  Daftar Program Terdaftar
                </h3>
                <div className="space-y-3">
                  {initialPrograms.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-lg border border-gray-100 p-3.5"
                    >
                      <span className="rounded-full bg-[#eaf2ee] px-2.5 py-0.5 text-[11px] font-semibold text-[#123d32]">
                        {p.category}
                      </span>
                      <p className="mt-1.5 font-bold text-gray-900">{p.name}</p>
                      <p className="text-xs text-gray-500">
                        {p.description || "Tidak ada deskripsi."}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB DATA DONASI (FR-10) */}
          {activeTab === "donasi" && (
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-xs">
              <h3 className="font-bold text-gray-900">
                Daftar Seluruh Donasi (View Amil)
              </h3>
              <p className="mb-4 text-xs text-gray-500">
                Sesuai QS. Al-Baqarah: 271 & HR. Bukhari no. 1423, identitas
                donatur anonim bernilai NULL pada view database sehingga tidak
                dapat dilihat Amil.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                    <tr>
                      <th className="px-3 py-2.5">Program</th>
                      <th className="px-3 py-2.5">Jenis</th>
                      <th className="px-3 py-2.5">Identitas Donatur</th>
                      <th className="px-3 py-2.5">Nominal (Terdekripsi)</th>
                      <th className="px-3 py-2.5">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {initialDonations.map((d) => (
                      <tr key={d.id}>
                        <td className="px-3 py-3 font-medium">
                          {d.program_name}
                        </td>
                        <td className="px-3 py-3 capitalize">{d.type}</td>
                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              d.is_anonymous
                                ? "bg-amber-50 text-amber-800"
                                : "bg-emerald-50 text-[#123d32]"
                            }`}
                          >
                            {d.donor_label}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#123d32]">
                          Rp {d.amount.toLocaleString("id-ID")}
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-500">
                          {new Date(d.created_at).toLocaleDateString("id-ID")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB PENYALURAN (FR-11) */}
          {activeTab === "penyaluran" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <form
                onSubmit={handleCreateDistribution}
                className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-xs"
              >
                <h3 className="font-bold text-gray-900">
                  Catat Penyaluran Dana
                </h3>
                <p className="text-xs text-gray-500">
                  Gunakan kode samaran penerima (misal: R-001) untuk menjaga
                  kehormatan mustahik (Hifz al-&apos;Irdh).
                </p>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Pilih Program
                  </label>
                  <select
                    value={distProgramId}
                    onChange={(e) => setDistProgramId(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm"
                  >
                    {initialPrograms.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Nominal Disalurkan (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    placeholder="Contoh: 500000"
                    value={distAmount}
                    onChange={(e) => setDistAmount(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Kode Samaran Penerima (Bukan Nama Asli)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: R-001"
                    value={recipientCode}
                    onChange={(e) => setRecipientCode(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loadingDist}
                  className="rounded-lg bg-[#123d32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1a5244] disabled:opacity-50"
                >
                  {loadingDist ? "Mencatat..." : "Catat Penyaluran"}
                </button>
              </form>

              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-xs">
                <h3 className="mb-4 font-bold text-gray-900">
                  Riwayat Penyaluran Tercatat
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                      <tr>
                        <th className="px-3 py-2">Program</th>
                        <th className="px-3 py-2">Kode Penerima</th>
                        <th className="px-3 py-2">Nominal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {initialDistributions.map((dist) => (
                        <tr key={dist.id}>
                          <td className="px-3 py-2.5 font-medium">
                            {dist.program_name}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs">
                            {dist.recipient_code}
                          </td>
                          <td className="px-3 py-2.5 font-semibold text-[#123d32]">
                            Rp {dist.amount.toLocaleString("id-ID")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
