"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthSidePanel from "@/components/auth-side-panel";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"donatur" | "amil" | "admin">("donatur");
  const [accessCode, setAccessCode] = useState("");
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setIsSuccess(false);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          accessCode,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Gagal mendaftar.");
        setLoading(false);
        return;
      }

      setIsSuccess(true);
      setMessage(result.message || "Registrasi berhasil!");
      setLoading(false);

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch {
      setMessage("Tidak dapat terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[48%_52%]">
      <AuthSidePanel
        eyebrow="BERGABUNG BERSAMA KAMI"
        title="Mulai langkah kebaikan yang terukur dan amanah."
        description="Buat akun untuk menyalurkan ZIS, mengelola distribusi amanah, atau mengawasi transparansi sistem."
        footer="© 2026 Amanah-ZIS · Amanah dalam setiap titipan."
      />

      <section className="flex min-h-screen items-center justify-center px-6 py-12 md:px-[70px]">
        <div className="w-full max-w-[420px]">
          <Link
            href="/"
            className="mb-10 flex items-center gap-3 text-[21px] font-extrabold text-[#123D32] lg:hidden"
          >
            <div className="grid h-[38px] w-[38px] place-items-center rounded-xl bg-[#123D32] text-xl text-white">
              A
            </div>
            Amanah-ZIS
          </Link>

          <div className="mb-7">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.13em] text-[#1D5B49]">
              Pendaftaran Akun
            </p>

            <h2 className="mt-2 text-[29px] font-bold tracking-tight text-[#26332E]">
              Buat akun baru
            </h2>

            <p className="mt-1 text-sm leading-6 text-[#68766E]">
              Lengkapi data di bawah ini dan pilih peran akun Anda.
            </p>
          </div>

          <form onSubmit={handleRegister}>
            {/* Nama Lengkap */}
            <div className="mb-4">
              <label className="mb-1.5 block text-[11px] font-bold text-[#46564D]">
                Nama lengkap
              </label>
              <input
                type="text"
                required
                maxLength={150}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama lengkap"
                className="h-[46px] w-full rounded-lg border border-[#DCE3DD] bg-white px-4 text-xs text-[#26332E] outline-none transition focus:border-[#1D5B49]"
              />
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="mb-1.5 block text-[11px] font-bold text-[#46564D]">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="h-[46px] w-full rounded-lg border border-[#DCE3DD] bg-white px-4 text-xs text-[#26332E] outline-none transition focus:border-[#1D5B49]"
              />
            </div>

            {/* Pilih Peran */}
            <div className="mb-4">
              <label className="mb-1.5 block text-[11px] font-bold text-[#46564D]">
                Daftar sebagai
              </label>
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as "donatur" | "amil" | "admin")
                }
                className="h-[46px] w-full rounded-lg border border-[#DCE3DD] bg-white px-4 text-xs font-medium text-[#26332E] outline-none transition focus:border-[#1D5B49]"
              >
                <option value="donatur" className="bg-white text-[#26332E]">
                  Donatur (Muzakki / Munfik)
                </option>
                <option value="amil" className="bg-white text-[#26332E]">
                  Amil (Pengelola Program & Penyaluran)
                </option>
                <option value="admin" className="bg-white text-[#26332E]">
                  Admin (Pengawas Sistem & Audit)
                </option>
              </select>
            </div>

            {/* Kode Otorisasi jika pilih Amil / Admin */}
            {(role === "amil" || role === "admin") && (
              <div className="mb-4 rounded-xl border border-[#dce8e2] bg-[#f4f7f1] p-3.5">
                <label className="mb-1.5 block text-[11px] font-bold text-[#123D32]">
                  Kode Otorisasi {role.toUpperCase()}
                </label>
                <input
                  type="text"
                  required
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  placeholder={
                    role === "amil"
                      ? "Masukkan: AMIL-AMANAH2026"
                      : "Masukkan: ADMIN-AMANAH2026"
                  }
                  className="h-[42px] w-full rounded-lg border border-[#DCE3DD] bg-white px-3.5 text-xs text-[#26332E] outline-none focus:border-[#1D5B49]"
                />
                <p className="mt-1.5 text-[10px] text-[#59645d]">
                  Gunakan kode otorisasi resmi lembaga untuk mengaktifkan peran{" "}
                  <span className="font-semibold uppercase">{role}</span>.
                </p>
              </div>
            )}

            {/* Kata Sandi */}
            <div className="mb-4">
              <label className="mb-1.5 block text-[11px] font-bold text-[#46564D]">
                Kata sandi
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="h-[46px] w-full rounded-lg border border-[#DCE3DD] bg-white px-4 pr-14 text-xs text-[#26332E] outline-none transition focus:border-[#1D5B49]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#75827B]"
                >
                  {showPassword ? "◉" : "◎"}
                </button>
              </div>
            </div>

            {message && (
              <p
                className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
                  isSuccess
                    ? "border-emerald-200 bg-emerald-50 text-[#123D32]"
                    : "border-red-200 bg-red-50 text-red-600"
                }`}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-5 flex w-full items-center justify-center rounded-lg bg-[#123D32] px-5 py-[13px] text-[13px] font-semibold text-white transition hover:bg-[#1D5B49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Mendaftarkan..." : "Daftar Sekarang"}
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] text-[#68766E]">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-bold text-[#123D32]">
              Masuk di sini
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
