import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserProfile } from "@/app/actions/auth";
import { getUserGroups, getGroupMembers } from "@/app/actions/group";
import { getGroupFinancialStats, getGroupExpenses } from "@/app/actions/expense";
import GroupModals from "@/components/dashboard/GroupModals";
import CoordinatorStatCards from "@/components/dashboard/CoordinatorStatCards";
import ExpenseSection from "@/components/dashboard/ExpenseSection";
import MemberPersonalAlert, { PersonalBillSummary } from "@/components/dashboard/MemberPersonalAlert";
import PaymentAccountCard from "@/components/dashboard/PaymentAccountCard";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  IconBuildingCommunity,
  IconUsers,
  IconShield,
  IconUser,
} from "@tabler/icons-react";

interface DashboardPageProps {
  searchParams?: { group?: string };
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }
  if (profile.role === "super_admin") {
    redirect("/admin");
  }
  const userGroups = await getUserGroups();

  // Pilih grup berdasarkan query ?group=<id> atau fallback ke grup pertama
  const requestedGroupId = searchParams?.group;
  const activeGroupData =
    (requestedGroupId
      ? userGroups.find((g) => g.group?.id === requestedGroupId)
      : null) || (userGroups.length > 0 ? userGroups[0] : null);

  const activeGroup = activeGroupData?.group || null;
  const isAdmin = activeGroupData?.role === "admin_grup";

  // Ambil daftar anggota, ringkasan kas, dan daftar pengeluaran aktif
  const [members, financialStats, expenses] = activeGroup
    ? await Promise.all([
        getGroupMembers(activeGroup.id),
        getGroupFinancialStats(activeGroup.id),
        getGroupExpenses(activeGroup.id),
      ])
    : [[], null, []];

  // Ekstraksi porsi tagihan kas pribadi untuk anggota yang sedang login
  const currentUserId = profile?.id;
  const userBills: PersonalBillSummary[] =
    currentUserId && expenses
      ? expenses.flatMap((exp) => {
          const myItem = exp.billItems.find((b) => b.userId === currentUserId);
          if (!myItem) return [];
          return [
            {
              billItemId: myItem.id,
              expenseId: exp.id,
              expenseTitle: exp.title,
              category: exp.category,
              splitAmount: myItem.splitAmount,
              status: myItem.status,
              dueDate: exp.dueDate,
            },
          ];
        })
      : [];

  return (
    <div className="d-flex flex-column gap-4">
      {/* Workspace Header & Pemilih Grup */}
      <section aria-labelledby="dashboard-page-title">
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3">
          <div className="min-w-0">
            <div className="text-secondary small fw-medium mb-1">
              Workspace Kas Kos {activeGroup ? (isAdmin ? "· Koordinator" : "· Anggota") : ""}
            </div>
            <h1 id="dashboard-page-title" className="h2 fw-bold text-dark m-0 text-truncate">
              {activeGroup ? activeGroup.group_name : `Halo, ${profile?.full_name || "Anak Kos"}`}
            </h1>
            <p className="text-secondary small m-0 mt-1">
              {activeGroup
                ? activeGroup.description || "Kelola pengeluaran bersama kamar kos secara transparan."
                : "Anda belum tergabung dalam kamar kos mana pun. Buat grup baru atau gabung dengan kode undangan 6 digit."}
            </p>
          </div>
        </div>

        {/* Pemilih Grup Aktif jika tergabung > 1 grup */}
        {userGroups.length > 1 && activeGroup && (
          <nav aria-label="Pindah Grup Kos" className="d-flex flex-wrap gap-2 mt-3">
            {userGroups.map((entry: any) => {
              if (!entry.group) return null;
              const isCurrent = entry.group.id === activeGroup.id;
              return (
                <Link
                  key={entry.group.id}
                  href={`/dashboard?group=${entry.group.id}`}
                  className={`kk-nav-link border ${isCurrent ? "is-active border-success-subtle" : ""}`}
                >
                  <IconBuildingCommunity size={16} />
                  <span>{entry.group.group_name}</span>
                </Link>
              );
            })}
          </nav>
        )}
      </section>

      {/* Kontrol Grup & Info Kode Invite */}
      <GroupModals activeGroup={activeGroup} isAdmin={isAdmin} />

      {/* Jika belum ada grup: Empty State */}
      {!activeGroup && (
        <SurfaceCard elevation="flat" padding="none">
          <EmptyState
            icon={<IconBuildingCommunity size={28} />}
            title="Belum Ada Kamar Kos Aktif"
            description="Buat kamar kos baru apabila Anda bendahara/koordinator, atau gunakan tombol Gabung dengan Kode untuk masuk ke kamar teman kos Anda."
          />
        </SurfaceCard>
      )}

      {/* Jika sudah ada grup */}
      {activeGroup && (
        <>
          {/* Ringkasan Tagihan Pribadi Anggota */}
          <MemberPersonalAlert
            userName={profile?.full_name || "Anak Kos"}
            bills={userBills}
          />

          {/* Ringkasan Keuangan Grup */}
          {financialStats && <CoordinatorStatCards stats={financialStats} />}

          {/* Area Fokus Utama: Daftar Tagihan & Pengeluaran Kas */}
          <ExpenseSection
            activeGroup={activeGroup}
            isAdmin={isAdmin}
            memberCount={members.length}
            initialExpenses={expenses}
            currentUserId={currentUserId}
          />

          {/* Informasi Pendamping: Rekening Kas & Penghuni Kos */}
          <div className="row g-4">
            <div className="col-lg-5">
              <PaymentAccountCard
                paymentBank={activeGroup.payment_bank}
                paymentAccountNumber={activeGroup.payment_account_number}
                paymentHolderName={activeGroup.payment_holder_name}
                isAdmin={isAdmin}
              />
            </div>

            <div className="col-lg-7">
              <SurfaceCard elevation="flat" padding="md" className="h-100">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div className="d-flex align-items-center gap-2">
                    <IconUsers size={20} className="text-teal" />
                    <h2 className="h4 m-0 fw-bold text-dark">
                      Penghuni Kos (<span className="tabular-nums">{members.length}</span>)
                    </h2>
                  </div>
                </div>

                {members.length === 0 ? (
                  <EmptyState
                    icon={<IconUsers size={24} />}
                    title="Belum Ada Penghuni"
                    description="Bagikan kode invite kamar kos agar anggota lain dapat bergabung."
                  />
                ) : (
                  <div className="table-responsive">
                    <table className="table table-vcenter table-hover m-0">
                      <thead>
                        <tr>
                          <th>Nama Penghuni</th>
                          <th>Kontak</th>
                          <th>Peran</th>
                        </tr>
                      </thead>
                      <tbody>
                        {members.map((m: any) => (
                          <tr key={m.id}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <span className="avatar avatar-sm bg-light border rounded-circle text-secondary">
                                  <IconUser size={15} />
                                </span>
                                <div className="fw-semibold text-dark">
                                  {m.profile?.full_name || "Anggota"}
                                </div>
                              </div>
                            </td>
                            <td className="text-secondary small tabular-nums">
                              {m.profile?.phone_number || "-"}
                            </td>
                            <td>
                              {m.role === "admin_grup" ? (
                                <StatusBadge tone="success" icon={<IconShield size={12} />}>
                                  Koordinator
                                </StatusBadge>
                              ) : (
                                <StatusBadge tone="neutral">Anggota</StatusBadge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </SurfaceCard>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
