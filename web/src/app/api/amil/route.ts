// [SYARIAH] Amanah pengelolaan & penyaluran ZISWAF kepada mustahik (QS. An-Nisa: 58; QS. At-Taubah: 60)
// [SYARIAH] Pembatasan hak akses sesuai keahlian/peran (HR. Bukhari no. 59)
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function verifyAmil() {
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

  if (profile?.role !== "amil") return null;
  return user;
}

export async function POST(req: Request) {
  const amil = await verifyAmil();
  if (!amil) {
    return NextResponse.json(
      { error: "Akses ditolak: hanya peran Amil yang diizinkan." },
      { status: 403 },
    );
  }

  const adminClient = createAdminClient();
  const body = await req.json();

  // FR-09: Tambah Program ZISWAF
  if (body.action === "create_program") {
    const { name, category, description } = body;
    if (!name || !category) {
      return NextResponse.json(
        { error: "Nama program dan kategori wajib diisi." },
        { status: 400 },
      );
    }

    const { data: program, error } = await adminClient
      .from("programs")
      .insert({
        name,
        category,
        description: description || null,
        created_by: amil.id,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // [SYARIAH] Akuntabilitas pencatatan (Analogi QS. Al-Baqarah: 282)
    await adminClient.from("audit_logs").insert({
      actor_id: amil.id,
      action: "create_program",
      object_type: "programs",
      object_id: program.id,
    });

    return NextResponse.json(
      { message: "Program berhasil dibuat." },
      { status: 201 },
    );
  }

  // FR-11: Catat Penyaluran dengan Kode Samaran Penerima
  if (body.action === "create_distribution") {
    const { program_id, amount, recipient_code } = body;
    if (!program_id || !amount || Number(amount) <= 0 || !recipient_code) {
      return NextResponse.json(
        {
          error:
            "Program, nominal (> 0), dan kode samaran penerima wajib diisi.",
        },
        { status: 400 },
      );
    }

    const { data: dist, error } = await adminClient
      .from("distributions")
      .insert({
        program_id,
        amount: Number(amount),
        recipient_code: recipient_code.trim(),
        distributed_by: amil.id,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await adminClient.from("audit_logs").insert({
      actor_id: amil.id,
      action: "record_distribution",
      object_type: "distributions",
      object_id: dist.id,
    });

    return NextResponse.json(
      { message: "Penyaluran berhasil dicatat." },
      { status: 201 },
    );
  }

  return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
}
