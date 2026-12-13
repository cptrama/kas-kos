"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface AdminActionResponse {
  success: boolean;
  error?: string;
  message?: string;
}

export interface PlatformMetrics {
  totalUsers: number;
  totalSuperAdmins: number;
  totalGroups: number;
  totalExpensesAmount: number;
  totalCollectedAmount: number;
  totalPendingAmount: number;
  collectionRatePercent: number;
}

export interface AdminGroupRow {
  id: string;
  groupName: string;
  description: string;
  inviteCode: string;
  coordinatorName: string;
  memberCount: number;
  expenseCount: number;
  totalBilled: number;
  totalCollected: number;
  createdAt: string;
}

export interface AdminUserRow {
  id: string;
  fullName: string;
  phoneNumber: string;
  role: "user" | "super_admin";
  groupsCount: number;
  createdAt: string;
}

export interface SuperAdminOverviewData {
  metrics: PlatformMetrics;
  groups: AdminGroupRow[];
  users: AdminUserRow[];
}

/**
 * Helper internal: Memastikan pemanggil terautentikasi dan memiliki role super_admin
 */
async function requireSuperAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, isSuperAdmin: false };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  return {
    supabase,
    user,
    isSuperAdmin: profile?.role === "super_admin",
  };
}

/**
 * Mengambil seluruh metrik platform, daftar grup kos, dan daftar pengguna untuk Super Admin
 */
export async function getSuperAdminOverviewData(): Promise<SuperAdminOverviewData | null> {
  const { supabase, isSuperAdmin } = await requireSuperAdmin();
  if (!isSuperAdmin) return null;

  const [profilesRes, groupsRes, membersRes, expensesRes, billItemsRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, phone_number, role, created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("groups")
        .select("id, group_name, description, invite_code, created_by, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("group_members").select("group_id, user_id, role"),
      supabase.from("expenses").select("id, group_id, total_amount"),
      supabase.from("bill_items").select("expense_id, split_amount, status"),
    ]);

  const profiles = profilesRes.data || [];
  const groups = groupsRes.data || [];
  const members = membersRes.data || [];
  const expenses = expensesRes.data || [];
  const billItems = billItemsRes.data || [];

  const profileMap = new Map<string, string>();
  profiles.forEach((p: any) => profileMap.set(p.id, p.full_name));

  // Agregasi anggota per grup & per user
  const membersPerGroup = new Map<string, number>();
  const coordinatorPerGroup = new Map<string, string>();
  const groupsPerUser = new Map<string, number>();

  members.forEach((m: any) => {
    membersPerGroup.set(m.group_id, (membersPerGroup.get(m.group_id) || 0) + 1);
    groupsPerUser.set(m.user_id, (groupsPerUser.get(m.user_id) || 0) + 1);
    if (m.role === "admin_grup" && !coordinatorPerGroup.has(m.group_id)) {
      coordinatorPerGroup.set(m.group_id, profileMap.get(m.user_id) || "Koordinator");
    }
  });

  // Agregasi tagihan & pembayaran per expense dan per grup
  const collectedByExpense = new Map<string, number>();
  let totalCollectedAmount = 0;
  let totalPendingAmount = 0;

  billItems.forEach((b: any) => {
    const amt = Number(b.split_amount) || 0;
    if (b.status === "paid") {
      totalCollectedAmount += amt;
      collectedByExpense.set(
        b.expense_id,
        (collectedByExpense.get(b.expense_id) || 0) + amt
      );
    } else {
      totalPendingAmount += amt;
    }
  });

  const expensesPerGroup = new Map<string, { count: number; total: number; collected: number }>();
  let totalExpensesAmount = 0;

  expenses.forEach((e: any) => {
    const amt = Number(e.total_amount) || 0;
    totalExpensesAmount += amt;
    const prev = expensesPerGroup.get(e.group_id) || { count: 0, total: 0, collected: 0 };
    expensesPerGroup.set(e.group_id, {
      count: prev.count + 1,
      total: prev.total + amt,
      collected: prev.collected + (collectedByExpense.get(e.id) || 0),
    });
  });

  const totalBillVolume = totalCollectedAmount + totalPendingAmount;
  const collectionRatePercent =
    totalBillVolume > 0 ? Math.round((totalCollectedAmount / totalBillVolume) * 100) : 0;

  const groupRows: AdminGroupRow[] = groups.map((g: any) => {
    const expStats = expensesPerGroup.get(g.id) || { count: 0, total: 0, collected: 0 };
    return {
      id: g.id,
      groupName: g.group_name,
      description: g.description || "-",
      inviteCode: g.invite_code,
      coordinatorName:
        coordinatorPerGroup.get(g.id) ||
        profileMap.get(g.created_by) ||
        "Belum Ada",
      memberCount: membersPerGroup.get(g.id) || 0,
      expenseCount: expStats.count,
      totalBilled: expStats.total,
      totalCollected: expStats.collected,
      createdAt: g.created_at,
    };
  });

  const userRows: AdminUserRow[] = profiles.map((p: any) => ({
    id: p.id,
    fullName: p.full_name,
    phoneNumber: p.phone_number || "-",
    role: p.role === "super_admin" ? "super_admin" : "user",
    groupsCount: groupsPerUser.get(p.id) || 0,
    createdAt: p.created_at,
  }));

  return {
    metrics: {
      totalUsers: profiles.length,
      totalSuperAdmins: profiles.filter((p: any) => p.role === "super_admin").length,
      totalGroups: groups.length,
      totalExpensesAmount,
      totalCollectedAmount,
      totalPendingAmount,
      collectionRatePercent,
    },
    groups: groupRows,
    users: userRows,
  };
}

/**
 * Server Action: Mengubah role pengguna antara 'user' dan 'super_admin'
 */
export async function updateUserRoleAction(formData: FormData): Promise<AdminActionResponse> {
  const targetUserId = formData.get("user_id")?.toString().trim();
  const nextRole = formData.get("role")?.toString().trim();

  if (!targetUserId || (nextRole !== "user" && nextRole !== "super_admin")) {
    return { success: false, error: "Data pengguna atau peran tidak valid." };
  }

  const { supabase, user, isSuperAdmin } = await requireSuperAdmin();
  if (!user || !isSuperAdmin) {
    return { success: false, error: "Akses ditolak. Hanya Super Admin yang berwenang." };
  }

  if (targetUserId === user.id && nextRole !== "super_admin") {
    return {
      success: false,
      error: "Anda tidak dapat menurunkan peran akun Super Admin yang sedang Anda gunakan.",
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ role: nextRole, updated_at: new Date().toISOString() })
    .eq("id", targetUserId);

  if (error) {
    return {
      success: false,
      error: `Gagal memperbarui peran: ${error.message}. Pastikan skrip add_super_admin_policies.sql sudah dijalankan di Supabase.`,
    };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard", "layout");
  return {
    success: true,
    message:
      nextRole === "super_admin"
        ? "Pengguna berhasil dipromosikan menjadi Super Admin."
        : "Peran pengguna berhasil dikembalikan menjadi Pengguna Reguler.",
  };
}

/**
 * Server Action: Menghapus grup kos dari platform (Moderasi Super Admin)
 */
export async function deleteGroupAsAdminAction(formData: FormData): Promise<AdminActionResponse> {
  const groupId = formData.get("group_id")?.toString().trim();
  if (!groupId) {
    return { success: false, error: "ID grup tidak valid." };
  }

  const { supabase, user, isSuperAdmin } = await requireSuperAdmin();
  if (!user || !isSuperAdmin) {
    return { success: false, error: "Akses ditolak. Hanya Super Admin yang berwenang." };
  }

  const { error } = await supabase.from("groups").delete().eq("id", groupId);

  if (error) {
    return {
      success: false,
      error: `Gagal menghapus grup: ${error.message}. Pastikan skrip add_super_admin_policies.sql sudah dijalankan di Supabase.`,
    };
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard", "layout");
  return {
    success: true,
    message: "Grup kos beserta seluruh riwayat tagihannya berhasil dihapus dari platform.",
  };
}
