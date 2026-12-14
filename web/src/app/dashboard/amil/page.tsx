// [SYARIAH] RBAC & Akses data donasi melalui view anonim (QS. An-Nisa: 58; QS. Al-Baqarah: 271)
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { decryptText } from "@/lib/crypto";
import { redirect } from "next/navigation";
import AmilClient from "./amil-client";

export const dynamic = "force-dynamic";

export default async function AmilDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const adminClient = createAdminClient();
  const { data: profile, error: profileError } = await adminClient
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f7f1] p-6 text-[#1c2923]">
        <div className="max-w-md rounded-xl border border-red-200 bg-white p-6 text-center shadow-sm">
          <p className="font-semibold text-red-600">
            Akses Dashboard Amil Gagal
          </p>
          <p className="mt-2 text-xs text-gray-700">
            Detail error:{" "}
            <span className="font-semibold">
              {profileError?.message ||
                "Baris user tidak ditemukan di tabel users."}
            </span>
          </p>
          <p className="mt-2 rounded bg-gray-100 p-2 font-mono text-[11px] text-gray-700 select-all">
            User ID: {user.id}
          </p>
        </div>
      </main>
    );
  }

  if (profile.role !== "amil") {
    redirect("/login");
  }

  // 1. Ambil daftar program
  const { data: programs } = await adminClient
    .from("programs")
    .select("id, name, category, description")
    .order("created_at", { ascending: false });

  const programMap = new Map((programs || []).map((p) => [p.id, p.name]));

  // 2. Ambil donasi WAJIB lewat amil_donation_view (donor_id otomatis NULL jika anonim)
  const { data: donationsRaw } = await adminClient
    .from("amil_donation_view")
    .select("*")
    .order("created_at", { ascending: false });

  // 3. Catat audit log akses daftar donasi oleh Amil (UC-05 include UC-13)
  await adminClient.from("audit_logs").insert({
    actor_id: user.id,
    action: "view_donation",
    object_type: "amil_donation_view",
  });

  const donations = (donationsRaw || []).map((d) => {
    let amount = 0;
    try {
      amount = Number(decryptText(d.amount_enc));
    } catch {
      amount = 0;
    }
    return {
      id: d.id,
      program_name: programMap.get(d.program_id) || "Program ZISWAF",
      type: d.type,
      amount,
      is_anonymous: d.is_anonymous,
      donor_label: d.is_anonymous
        ? "Hamba Allah (Anonim)"
        : `Donatur #${String(d.donor_id).slice(0, 6)}`,
      created_at: d.created_at,
    };
  });

  // 4. Ambil riwayat penyaluran
  const { data: distRaw } = await adminClient
    .from("distributions")
    .select("id, program_id, amount, recipient_code, created_at")
    .order("created_at", { ascending: false });

  const distributions = (distRaw || []).map((dist) => ({
    id: dist.id,
    program_name: programMap.get(dist.program_id) || "Program ZISWAF",
    amount: Number(dist.amount),
    recipient_code: dist.recipient_code,
    created_at: dist.created_at,
  }));

  return (
    <AmilClient
      initialPrograms={programs || []}
      initialDonations={donations}
      initialDistributions={distributions}
    />
  );
}
