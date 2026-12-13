// [SYARIAH] RBAC & Akuntabilitas pencatatan audit log (QS. An-Nisa: 58; Analogi QS. Al-Baqarah: 282)
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { decryptText } from "@/lib/crypto";
import { redirect } from "next/navigation";
import AdminClient from "./admin-client";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const adminClient = createAdminClient();
  const { data: profile } = await adminClient
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  // 1. Ambil daftar pengguna dan dekripsi nama
  const { data: usersRaw } = await adminClient
    .from("users")
    .select("id, name_enc, role, created_at, anonymized_at")
    .order("created_at", { ascending: false });

  const users = (usersRaw || []).map((u) => {
    let name = "[Data Teranonimisasi]";
    if (u.name_enc && !u.anonymized_at) {
      try {
        name = decryptText(u.name_enc);
      } catch {
        name = "Pengguna Terenkripsi";
      }
    }
    return {
      id: u.id,
      name,
      role: u.role,
      created_at: u.created_at,
      anonymized_at: u.anonymized_at,
    };
  });

  // 2. Ambil daftar permintaan data
  const { data: requests } = await adminClient
    .from("data_requests")
    .select("id, user_id, type, status, requested_at")
    .order("requested_at", { ascending: false });

  // 3. Ambil audit log terbaru (FR-17)
  const { data: logs } = await adminClient
    .from("audit_logs")
    .select("id, actor_id, action, object_type, created_at")
    .order("id", { ascending: false })
    .limit(50);

  return (
    <AdminClient users={users} requests={requests || []} logs={logs || []} />
  );
}
