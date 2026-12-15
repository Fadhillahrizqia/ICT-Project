"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LogoutButton from "@/app/logout-button";

type UserItem = {
  id: string;
  name: string;
  role: string;
  created_at: string;
  anonymized_at: string | null;
};

type RequestItem = {
  id: string;
  user_id: string;
  type: string;
  status: string;
  requested_at: string;
};

type LogItem = {
  id: number;
  actor_id: string | null;
  action: string;
  object_type: string | null;
  created_at: string;
};

export default function AdminClient({
  users,
  requests,
  logs,
}: {
  users: UserItem[];
  requests: RequestItem[];
  logs: LogItem[];
}) {
  const router = useRouter();
  const [userList, setUserList] = useState<UserItem[]>(users);
  const [activeTab, setActiveTab] = useState<
    "ringkasan" | "users" | "requests" | "logs"
  >("ringkasan");

  const menuClass = (tab: typeof activeTab) =>
    `w-full text-left block rounded-lg px-4 py-3 text-sm transition ${
      activeTab === tab
        ? "bg-[#286052] font-semibold text-white"
        : "text-[#d0ded6] hover:bg-[#205044]"
    }`;

  async function handleRoleChange(targetUserId: string, newRole: string) {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "change_role", targetUserId, newRole }),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.error);

    setUserList((prev) =>
      prev.map((u) => (u.id === targetUserId ? { ...u, role: newRole } : u)),
    );
    alert(data.message);
    router.refresh();
  }

  async function handleProcessRequest(
    requestId: string,
    status: "done" | "rejected",
  ) {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "process_request", requestId, status }),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.error);
    alert(data.message);
    router.refresh();
  }

  async function handleTestImmutable(logId: number) {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "test_delete_log", logId }),
    });
    const data = await res.json();
    alert(
      `Hasil Uji TC-08 (Audit Log Append-Only):\n` +
        `Ditolak Database: ${data.blocked ? "YA (Aman)" : "TIDAK"}\n` +
        `Pesan PostgreSQL: "${data.message}"`,
    );
  }

  const donaturCount = userList.filter((u) => u.role === "donatur").length;
  const amilCount = userList.filter((u) => u.role === "amil").length;
  const pendingCount = requests.filter((r) => r.status === "pending").length;

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8f7] text-gray-900 lg:flex-row">
      {/* Sidebar Admin */}
      <aside className="flex w-full flex-col bg-[#123d32] px-6 py-7 text-white lg:sticky lg:top-0 lg:h-screen lg:w-[240px] lg:shrink-0">
        <Link href="/dashboard/admin" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4f1e8] text-xl font-bold text-[#123d32]">
            A
          </div>
          <span className="text-lg font-bold tracking-tight">Amanah-ZIS</span>
        </Link>

        <div className="mt-12">
          <p className="mb-3 text-[10px] font-bold tracking-[0.15em] text-[#a9c2b5]">
            MENU UTAMA
          </p>
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab("ringkasan")}
              className={menuClass("ringkasan")}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={menuClass("users")}
            >
              Manajemen Pengguna
            </button>
            <button
              onClick={() => setActiveTab("requests")}
              className={menuClass("requests")}
            >
              Permintaan Data
            </button>
            <button
              onClick={() => setActiveTab("logs")}
              className={menuClass("logs")}
            >
              Audit Log
            </button>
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
          <div>
            <p className="text-xs text-gray-500">Amanah-ZIS / Panel Admin</p>
            <h1 className="text-2xl font-bold text-gray-900">
              Dashboard Admin
            </h1>
            <p className="text-sm text-gray-600">
              Pengawasan pengguna, permintaan data, dan keamanan sistem.
            </p>
          </div>

          {/* Banner Administrator */}
          <div className="rounded-2xl border border-[#dce8e2] bg-[#eaf2ee] p-6">
            <p className="text-[11px] font-bold tracking-wider text-[#123d32] uppercase">
              ADMINISTRATOR
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Kontrol dan pengawasan sistem.
            </h2>
            <p className="mt-1 text-sm text-gray-700">
              Pantau pengguna, proses permintaan kedaulatan data, dan tinjau
              aktivitas audit log append-only Amanah-ZIS.
            </p>
          </div>

          {/* 4 Kartu Statistik */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
              <p className="text-xs text-gray-500">Total pengguna</p>
              <p className="mt-1 text-3xl font-extrabold text-[#123d32]">
                {String(userList.length).padStart(2, "0")}
              </p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
              <p className="text-xs text-gray-500">Donatur</p>
              <p className="mt-1 text-3xl font-extrabold text-[#123d32]">
                {String(donaturCount).padStart(2, "0")}
              </p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
              <p className="text-xs text-gray-500">Amil</p>
              <p className="mt-1 text-3xl font-extrabold text-[#123d32]">
                {String(amilCount).padStart(2, "0")}
              </p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-xs">
              <p className="text-xs text-gray-500">Permintaan pending</p>
              <p className="mt-1 text-3xl font-extrabold text-[#123d32]">
                {String(pendingCount).padStart(2, "0")}
              </p>
            </div>
          </div>

          {/* TAB RINGKASAN */}
          {activeTab === "ringkasan" && (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-xs lg:col-span-2">
                <h3 className="mb-4 font-bold text-gray-900">
                  Aktivitas sistem terbaru
                </h3>
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-600 uppercase">
                    <tr>
                      <th className="px-3 py-2.5">Aktivitas</th>
                      <th className="px-3 py-2.5">Objek</th>
                      <th className="px-3 py-2.5">Waktu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {logs.slice(0, 6).map((l) => (
                      <tr key={l.id}>
                        <td className="px-3 py-3 font-medium text-gray-900">
                          {l.action}
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-600">
                          {l.object_type || "-"}
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-600">
                          {new Date(l.created_at).toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-xs">
                <h3 className="mb-4 font-bold text-gray-900">
                  Ringkasan keamanan
                </h3>
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#eaf2ee] px-2.5 py-1 font-semibold text-[#123d32]">
                      RBAC aktif
                    </span>
                    <span className="text-gray-600">
                      Kebijakan akses 3 peran
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#eaf2ee] px-2.5 py-1 font-semibold text-[#123d32]">
                      Audit append-only
                    </span>
                    <span className="text-gray-600">Trigger anti-ubah log</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#eaf2ee] px-2.5 py-1 font-semibold text-[#123d32]">
                      AES-256-GCM
                    </span>
                    <span className="text-gray-600">
                      Enkripsi data sensitif
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB MANAJEMEN PENGGUNA */}
          {activeTab === "users" && (
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-xs">
              <h3 className="mb-4 font-bold text-gray-900">
                Manajemen Pengguna & Peran (RBAC)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-600 uppercase">
                    <tr>
                      <th className="px-3 py-2.5">Nama (Terdekripsi)</th>
                      <th className="px-3 py-2.5">Peran</th>
                      <th className="px-3 py-2.5">Status Akun</th>
                      <th className="px-3 py-2.5">Ubah Peran</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {userList.map((u) => (
                      <tr key={u.id}>
                        <td className="px-3 py-3 font-bold text-gray-900">
                          {u.name}
                        </td>
                        <td className="px-3 py-3 uppercase text-xs font-bold text-[#123d32]">
                          {u.role}
                        </td>
                        <td className="px-3 py-3 text-xs">
                          {u.anonymized_at ? (
                            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 font-medium text-gray-700">
                              Teranonimisasi
                            </span>
                          ) : (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-[#123d32]">
                              Aktif
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <select
                            value={u.role}
                            disabled={Boolean(u.anonymized_at)}
                            onChange={(e) =>
                              handleRoleChange(u.id, e.target.value)
                            }
                            className="rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-900"
                          >
                            <option value="donatur">donatur</option>
                            <option value="amil">amil</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB PERMINTAAN DATA */}
          {activeTab === "requests" && (
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-xs">
              <h3 className="mb-4 font-bold text-gray-900">
                Daftar Permintaan Kedaulatan Data
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-600 uppercase">
                    <tr>
                      <th className="px-3 py-2.5">ID Pemohon</th>
                      <th className="px-3 py-2.5">Jenis</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Waktu</th>
                      <th className="px-3 py-2.5">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {requests.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-3 font-mono text-xs text-gray-900">
                          {r.user_id.slice(0, 8)}...
                        </td>
                        <td className="px-3 py-3 uppercase text-xs font-bold text-gray-900">
                          {r.type}
                        </td>
                        <td className="px-3 py-3">
                          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                            {r.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-600">
                          {new Date(r.requested_at).toLocaleString("id-ID")}
                        </td>
                        <td className="px-3 py-3 space-x-2">
                          {r.status === "pending" ? (
                            <>
                              <button
                                onClick={() =>
                                  handleProcessRequest(r.id, "done")
                                }
                                className="rounded bg-[#123d32] px-2.5 py-1 text-xs text-white"
                              >
                                Selesaikan
                              </button>
                              <button
                                onClick={() =>
                                  handleProcessRequest(r.id, "rejected")
                                }
                                className="rounded bg-red-600 px-2.5 py-1 text-xs text-white"
                              >
                                Tolak
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-gray-500">
                              Diproses
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {requests.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-3 py-6 text-center text-xs text-gray-500"
                        >
                          Belum ada permintaan data.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB AUDIT LOG */}
          {activeTab === "logs" && (
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-xs">
              <h3 className="font-bold text-gray-900">
                Audit Log Sistem (Append-Only)
              </h3>
              <p className="mb-4 text-xs text-gray-600">
                Sesuai analogi QS. Al-Baqarah: 282. Log ini dilindungi trigger
                PostgreSQL sehingga tidak dapat diubah atau dihapus.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-600 uppercase">
                    <tr>
                      <th className="px-3 py-2.5">ID</th>
                      <th className="px-3 py-2.5">Aksi</th>
                      <th className="px-3 py-2.5">Objek</th>
                      <th className="px-3 py-2.5">Waktu</th>
                      <th className="px-3 py-2.5">Uji Imutabilitas (TC-08)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {logs.map((l) => (
                      <tr key={l.id}>
                        <td className="px-3 py-3 font-mono text-xs text-gray-900">
                          #{l.id}
                        </td>
                        <td className="px-3 py-3 font-semibold text-gray-900">
                          {l.action}
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-600">
                          {l.object_type || "-"}
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-600">
                          {new Date(l.created_at).toLocaleString("id-ID")}
                        </td>
                        <td className="px-3 py-3">
                          <button
                            onClick={() => handleTestImmutable(l.id)}
                            className="text-xs font-medium text-red-600 underline hover:text-red-800"
                          >
                            Coba Hapus Log
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
