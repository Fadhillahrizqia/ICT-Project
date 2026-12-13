// [SYARIAH] Akuntabilitas pencatatan & audit log append-only (Analogi QS. Al-Baqarah: 282)
// [SYARIAH] Amanah pengelolaan sistem (QS. An-Nisa: 58)
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function verifyAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const adminClient = createAdminClient();
  const { data: profile } = await adminClient
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") return null;
  return user;
}

export async function POST(req: Request) {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Akses ditolak: hanya peran Admin yang diizinkan." },
      { status: 403 },
    );
  }

  const adminClient = createAdminClient();
  const body = await req.json();

  // FR-18: Ubah peran pengguna (donatur / amil / admin)
  if (body.action === "change_role") {
    const { targetUserId, newRole } = body;
    if (!["donatur", "amil", "admin"].includes(newRole)) {
      return NextResponse.json(
        { error: "Peran tidak valid." },
        { status: 400 },
      );
    }

    const { error } = await adminClient
      .from("users")
      .update({ role: newRole })
      .eq("id", targetUserId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await adminClient.from("audit_logs").insert({
      actor_id: admin.id,
      action: `change_role_to_${newRole}`,
      object_type: "users",
      object_id: targetUserId,
    });

    return NextResponse.json({
      message: "Peran pengguna berhasil diperbarui.",
    });
  }

  // FR-18: Proses permintaan data (done / rejected)
  if (body.action === "process_request") {
    const { requestId, status } = body;
    if (!["done", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "Status tidak valid." },
        { status: 400 },
      );
    }

    const { error } = await adminClient
      .from("data_requests")
      .update({
        status,
        processed_at: new Date().toISOString(),
      })
      .eq("id", requestId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await adminClient.from("audit_logs").insert({
      actor_id: admin.id,
      action: `process_data_request_${status}`,
      object_type: "data_requests",
      object_id: requestId,
    });

    return NextResponse.json({
      message: `Permintaan data ditandai sebagai ${status}.`,
    });
  }

  // Pengujian TC-08: Membuktikan trigger database menolak penghapusan audit_logs
  if (body.action === "test_delete_log") {
    const { logId } = body;
    const { error } = await adminClient
      .from("audit_logs")
      .delete()
      .eq("id", logId);

    return NextResponse.json({
      blocked: Boolean(error),
      message: error?.message || "Log berhasil dihapus",
    });
  }

  return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
}
