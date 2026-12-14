import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { encryptText } from "@/lib/crypto";

const STAFF_ACCESS_CODES: Record<string, string> = {
  amil: "AMIL-AMANAH2026",
  admin: "ADMIN-AMANAH2026",
};

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = String(body.name || "").trim();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "donatur")
      .trim()
      .toLowerCase();
    const accessCode = String(body.accessCode || "").trim();

    if (!name || name.length > 150 || !email || password.length < 8) {
      return NextResponse.json(
        {
          message:
            "Nama maksimal 150 karakter, email, dan password minimal 8 karakter wajib diisi.",
        },
        { status: 400 },
      );
    }

    if (!["donatur", "amil", "admin"].includes(role)) {
      return NextResponse.json(
        { message: "Peran pengguna tidak valid." },
        { status: 400 },
      );
    }

    if (role === "amil" || role === "admin") {
      if (accessCode !== STAFF_ACCESS_CODES[role]) {
        return NextResponse.json(
          { message: `Kode otorisasi ${role.toUpperCase()} tidak valid.` },
          { status: 403 },
        );
      }
    }

    const supabase = await createClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }

    if (!data.user || data.user.identities?.length === 0) {
      return NextResponse.json(
        { message: "Email sudah terdaftar. Silakan gunakan email lain." },
        { status: 409 },
      );
    }

    const admin = createAdminClient();
    const encryptedName = encryptText(name);

    const { error: profileError } = await admin
      .from("users")
      .update({
        name_enc: encryptedName,
        role: role,
      })
      .eq("id", data.user.id);

    if (profileError) {
      console.error("Gagal menyimpan profil:", profileError.message);

      return NextResponse.json(
        {
          message:
            "Akun berhasil dibuat, tetapi profil gagal disimpan. Hubungi administrator.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      message: `Registrasi sebagai ${role.toUpperCase()} berhasil! Silakan masuk menggunakan akun Anda.`,
    });
  } catch (error) {
    console.error("Register API error:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 },
    );
  }
}
