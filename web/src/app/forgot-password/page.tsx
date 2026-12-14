"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setMessage(
        "Tautan atur ulang kata sandi telah dikirim ke email Anda. Silakan cek kotak masuk atau folder spam.",
      );
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7f1] px-4 text-[#1c2923]">
      <div className="w-full max-w-md rounded-2xl border border-[#e5eae3] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-[#174f40]">Lupa Kata Sandi</h1>
        <p className="mt-2 text-sm text-gray-600">
          Masukkan email terdaftar Anda untuk menerima tautan pengaturan ulang
          kata sandi.
        </p>

        <form onSubmit={handleReset} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#174f40] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-xs text-red-600">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-lg bg-emerald-50 p-3 text-xs text-[#174f40]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#174f40] py-2.5 text-sm font-semibold text-white hover:bg-[#103d31] disabled:opacity-50"
          >
            {loading ? "Mengirim..." : "Kirim Tautan Reset Sandi"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-xs font-semibold text-[#174f40] hover:underline"
          >
            ← Kembali ke halaman Login
          </Link>
        </div>
      </div>
    </main>
  );
}
