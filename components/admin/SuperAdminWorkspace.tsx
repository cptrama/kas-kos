"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import {
  SuperAdminOverviewData,
  AdminGroupRow,
  AdminUserRow,
  updateUserRoleAction,
  deleteGroupAsAdminAction,
} from "@/app/actions/admin";
import { formatRupiah, formatDateIndo } from "@/lib/utils";
import { showToast, showLoading } from "@/components/ui/ToastNotification";
import {
  IconLayoutDashboard,
  IconBuildingCommunity,
  IconUsers,
  IconArrowLeft,
  IconSearch,
  IconTrash,
  IconShield,
  IconShieldOff,
  IconWallet,
  IconChartPie,
  IconChevronLeft,
  IconChevronRight,
  IconAlertTriangle,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconRefresh,
} from "@tabler/icons-react";

type AdminModule = "overview" | "groups" | "users";

type PendingConfirm =
  | {
      kind: "delete_group";
      group: AdminGroupRow;
    }
  | {
      kind: "change_role";
      user: AdminUserRow;
      nextRole: "user" | "super_admin";
    }
  | null;

interface SuperAdminWorkspaceProps {
  currentUserId: string;
  initialData: SuperAdminOverviewData;
}

const PAGE_SIZE = 10;

export default function SuperAdminWorkspace({
  currentUserId,
  initialData,
}: SuperAdminWorkspaceProps) {
  const [activeModule, setActiveModule] = useState<AdminModule>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Filter, Sort, Pagination: Grup Kos
  const [groupQuery, setGroupQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState<"all" | "active_bills" | "empty">("all");
  const [groupSort, setGroupSort] = useState<"newest" | "billed_desc" | "members_desc" | "name_asc">("newest");
  const [groupPage, setGroupPage] = useState(1);

  // Filter, Sort, Pagination: Pengguna
  const [userQuery, setUserQuery] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<"all" | "super_admin" | "user">("all");
  const [userSort, setUserSort] = useState<"newest" | "name_asc" | "groups_desc">("newest");
  const [userPage, setUserPage] = useState(1);

  // Confirmation Dialog State
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);
  const [isMutating, setIsMutating] = useState(false);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!pendingConfirm) return;
    // Keamanan aksi destruktif: fokus default selalu di tombol Batal
    const id = requestAnimationFrame(() => cancelBtnRef.current?.focus());

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isMutating) {
        setPendingConfirm(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pendingConfirm, isMutating]);

  const { metrics, groups, users } = initialData;

  const filteredGroups = useMemo(() => {
    const q = groupQuery.trim().toLowerCase();
    const list = groups.filter((g) => {
      const matchQuery =
        !q ||
        g.groupName.toLowerCase().includes(q) ||
        g.inviteCode.toLowerCase().includes(q) ||
        g.coordinatorName.toLowerCase().includes(q);
      const matchStatus =
        groupFilter === "all" ||
        (groupFilter === "active_bills" && g.expenseCount > 0) ||
        (groupFilter === "empty" && g.expenseCount === 0);
      return matchQuery && matchStatus;
    });

    return [...list].sort((a, b) => {
      if (groupSort === "billed_desc") return b.totalBilled - a.totalBilled;
      if (groupSort === "members_desc") return b.memberCount - a.memberCount;
      if (groupSort === "name_asc") return a.groupName.localeCompare(b.groupName, "id");
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [groups, groupQuery, groupFilter, groupSort]);

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    const list = users.filter((u) => {
      const matchQuery =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.phoneNumber.toLowerCase().includes(q);
      const matchRole = userRoleFilter === "all" || u.role === userRoleFilter;
      return matchQuery && matchRole;
    });

    return [...list].sort((a, b) => {
      if (userSort === "name_asc") return a.fullName.localeCompare(b.fullName, "id");
      if (userSort === "groups_desc") return b.groupsCount - a.groupsCount;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [users, userQuery, userRoleFilter, userSort]);

  const groupTotalPages = Math.max(1, Math.ceil(filteredGroups.length / PAGE_SIZE));
  const safeGroupPage = Math.min(groupPage, groupTotalPages);
  const paginatedGroups = filteredGroups.slice(
    (safeGroupPage - 1) * PAGE_SIZE,
    safeGroupPage * PAGE_SIZE
  );

  const userTotalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safeUserPage = Math.min(userPage, userTotalPages);
  const paginatedUsers = filteredUsers.slice(
    (safeUserPage - 1) * PAGE_SIZE,
    safeUserPage * PAGE_SIZE
  );

  const moduleMeta: Record<AdminModule, { title: string; subtitle: string }> = {
    overview: {
      title: "Ringkasan Platform",
      subtitle: "Pantau metrik pertumbuhan tenant kos, total tagihan, dan rasio pelunasan lintas grup.",
    },
    groups: {
      title: "Grup Kamar Kos",
      subtitle: "Kelola daftar kamar kos dan kontrakan aktif yang terdaftar di platform KasKos.",
    },
    users: {
      title: "Pengguna & Peran",
      subtitle: "Kelola akun penghuni, koordinator, serta hak akses Super Admin.",
    },
  };

  function resetGroupFilters() {
    setGroupQuery("");
    setGroupFilter("all");
    setGroupSort("newest");
    setGroupPage(1);
  }

  function resetUserFilters() {
    setUserQuery("");
    setUserRoleFilter("all");
    setUserSort("newest");
    setUserPage(1);
  }

  async function executeConfirmedAction() {
    if (!pendingConfirm) return;
    setIsMutating(true);
    showLoading(true);

    try {
      const formData = new FormData();
      if (pendingConfirm.kind === "delete_group") {
        formData.append("group_id", pendingConfirm.group.id);
        const res = await deleteGroupAsAdminAction(formData);
        if (!res.success) {
          showToast("danger", res.error || "Gagal menghapus grup kos.");
        } else {
          showToast("success", res.message || "Grup kos berhasil dihapus.");
          setPendingConfirm(null);
        }
      } else if (pendingConfirm.kind === "change_role") {
        formData.append("user_id", pendingConfirm.user.id);
        formData.append("role", pendingConfirm.nextRole);
        const res = await updateUserRoleAction(formData);
        if (!res.success) {
          showToast("danger", res.error || "Gagal mengubah peran pengguna.");
        } else {
          showToast("success", res.message || "Peran pengguna berhasil diperbarui.");
          setPendingConfirm(null);
        }
      }
    } catch {
      showToast("danger", "Terjadi kendala saat memproses permintaan.");
    } finally {
      setIsMutating(false);
      showLoading(false);
    }
  }

  return (
    <div className="row g-4 align-items-start">
      {/* Structured Sidebar Navigation (Desktop & Collapsible) */}
      <aside
        className={`col-12 ${sidebarCollapsed ? "col-lg-auto" : "col-lg-3"}`}
        aria-label="Sidebar Panel Super Admin"
      >
        <div className="card p-3">
          <div className="d-flex align-items-center justify-content-between mb-2">
            {!sidebarCollapsed && (
              <span className="text-secondary fw-bold text-uppercase" style={{ fontSize: "11px", letterSpacing: "0.06em" }}>
                Menu Operasional
              </span>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="btn btn-icon btn-sm btn-ghost-secondary d-none d-lg-inline-flex"
              aria-expanded={!sidebarCollapsed}
              aria-label={sidebarCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
              title={sidebarCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            >
              {sidebarCollapsed ? (
                <IconLayoutSidebarLeftExpand size={18} />
              ) : (
                <IconLayoutSidebarLeftCollapse size={18} />
              )}
            </button>
          </div>

          <nav aria-label="Navigasi Modul Super Admin" className="d-flex flex-row flex-wrap flex-lg-column gap-2">
            {!sidebarCollapsed && (
              <div className="d-none d-lg-block text-muted small fw-semibold px-2 pt-1">
                Monitoring
              </div>
            )}
            <button
              type="button"
              onClick={() => setActiveModule("overview")}
              className={`admin-nav-btn flex-shrink-0 ${activeModule === "overview" ? "is-active" : ""}`}
              title="Ringkasan Platform"
            >
              <span className="d-flex align-items-center gap-2">
                <IconLayoutDashboard size={18} />
                {!sidebarCollapsed && <span>Ringkasan</span>}
              </span>
            </button>

            {!sidebarCollapsed && (
              <div className="d-none d-lg-block text-muted small fw-semibold px-2 pt-2">
                Manajemen Tenant
              </div>
            )}
            <button
              type="button"
              onClick={() => setActiveModule("groups")}
              className={`admin-nav-btn flex-shrink-0 ${activeModule === "groups" ? "is-active" : ""}`}
              title="Grup Kamar Kos"
            >
              <span className="d-flex align-items-center gap-2">
                <IconBuildingCommunity size={18} />
                {!sidebarCollapsed && <span>Grup Kos</span>}
              </span>
              {!sidebarCollapsed && (
                <span className="badge bg-teal-lt text-teal tabular-nums">{groups.length}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveModule("users")}
              className={`admin-nav-btn flex-shrink-0 ${activeModule === "users" ? "is-active" : ""}`}
              title="Pengguna & Peran"
            >
              <span className="d-flex align-items-center gap-2">
                <IconUsers size={18} />
                {!sidebarCollapsed && <span>Pengguna</span>}
              </span>
              {!sidebarCollapsed && (
                <span className="badge bg-secondary-lt tabular-nums">{users.length}</span>
              )}
            </button>

            {!sidebarCollapsed && (
              <div className="d-none d-lg-block border-top my-2" />
            )}
            <Link
              href="/dashboard"
              className="admin-nav-btn flex-shrink-0 d-none d-lg-flex"
              title="Kembali ke Dashboard Kos"
            >
              <span className="d-flex align-items-center gap-2">
                <IconArrowLeft size={18} />
                {!sidebarCollapsed && <span>Dashboard Kos</span>}
              </span>
            </Link>
          </nav>
        </div>
      </aside>

      {/* Main Operational Area */}
      <div className={`col-12 ${sidebarCollapsed ? "col-lg" : "col-lg-9"} min-w-0`}>
        {/* Breadcrumb & Section Header */}
        <section className="mb-4" aria-labelledby="admin-module-heading">
          <nav aria-label="Breadcrumb" className="mb-2">
            <ol className="breadcrumb breadcrumb-arrows m-0 small align-items-center">
              <li className="breadcrumb-item d-inline-flex align-items-center">
                <Link href="/dashboard" className="text-decoration-none text-secondary">
                  Beranda
                </Link>
              </li>
              <li className="breadcrumb-item d-inline-flex align-items-center">
                <button
                  type="button"
                  onClick={() => setActiveModule("overview")}
                  className="text-secondary p-0 border-0 bg-transparent"
                  style={{ fontSize: "inherit", lineHeight: "inherit", fontWeight: "inherit", cursor: "pointer" }}
                >
                  Super Admin
                </button>
              </li>
              <li className="breadcrumb-item active text-teal fw-semibold d-inline-flex align-items-center" aria-current="page">
                {moduleMeta[activeModule].title}
              </li>
            </ol>
          </nav>

          <h1 id="admin-module-heading" className="h2 fw-bold text-dark m-0">
            {moduleMeta[activeModule].title}
          </h1>
          <p className="text-secondary small m-0 mt-1">
            {moduleMeta[activeModule].subtitle}
          </p>
        </section>

        {/* Global KPI Metrics (Shown on Overview) */}
        {activeModule === "overview" && (
          <section className="mb-4" aria-label="Metrik Global Platform">
            <div className="row row-cards g-3">
              <div className="col-6 col-xl-3">
                <article className="card h-100 p-3">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="text-secondary small fw-medium">Total Pengguna</span>
                    <span className="badge bg-blue-lt p-2 rounded-circle">
                      <IconUsers size={16} />
                    </span>
                  </div>
                  <div className="fs-2 fw-bold text-dark tabular-nums">
                    {metrics.totalUsers}
                  </div>
                  <div className="text-muted small mt-1">
                    Termasuk {metrics.totalSuperAdmins} Super Admin
                  </div>
                </article>
              </div>

              <div className="col-6 col-xl-3">
                <article className="card h-100 p-3">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="text-secondary small fw-medium">Grup Kos Aktif</span>
                    <span className="badge bg-teal-lt p-2 rounded-circle">
                      <IconBuildingCommunity size={16} />
                    </span>
                  </div>
                  <div className="fs-2 fw-bold text-dark tabular-nums">
                    {metrics.totalGroups}
                  </div>
                  <div className="text-muted small mt-1">
                    Unit kamar &amp; kontrakan
                  </div>
                </article>
              </div>

              <div className="col-6 col-xl-3">
                <article className="card h-100 p-3">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="text-secondary small fw-medium">Total Tagihan</span>
                    <span className="badge bg-green-lt p-2 rounded-circle">
                      <IconWallet size={16} />
                    </span>
                  </div>
                  <div className="fs-2 fw-bold text-dark tabular-nums text-truncate" title={formatRupiah(metrics.totalExpensesAmount)}>
                    {formatRupiah(metrics.totalExpensesAmount)}
                  </div>
                  <div className="text-teal small mt-1 tabular-nums">
                    Lunas: {formatRupiah(metrics.totalCollectedAmount)}
                  </div>
                </article>
              </div>

              <div className="col-6 col-xl-3">
                <article className="card h-100 p-3">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="text-secondary small fw-medium">Rasio Pelunasan</span>
                    <span className="badge bg-yellow-lt p-2 rounded-circle">
                      <IconChartPie size={16} />
                    </span>
                  </div>
                  <div className="fs-2 fw-bold text-dark tabular-nums">
                    {metrics.collectionRatePercent}%
                  </div>
                  <div className="progress progress-sm mt-2">
                    <div
                      className="progress-bar bg-teal"
                      style={{ width: `${metrics.collectionRatePercent}%` }}
                      role="progressbar"
                      aria-valuenow={metrics.collectionRatePercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    />
                  </div>
                </article>
              </div>
            </div>
          </section>
        )}

        {/* Section 1: High-Density Table Grup Kamar Kos (Overview & Groups tab) */}
        {(activeModule === "overview" || activeModule === "groups") && (
          <section className="card mb-4 overflow-hidden" aria-labelledby="groups-table-title">
            <div className="card-header p-3 border-bottom d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div>
                <h2 id="groups-table-title" className="h4 fw-bold m-0">
                  Daftar Grup Kamar Kos ({filteredGroups.length})
                </h2>
                <p className="text-secondary small m-0">
                  Data tenant kos beserta koordinator dan volume iuran tercatat.
                </p>
              </div>

              {/* Integrated Toolbar: Search, Filter, Sort */}
              <div className="d-flex flex-wrap flex-xl-nowrap gap-2 align-items-center admin-toolbar">
                <div className="position-relative flex-grow-1 flex-sm-grow-0" style={{ minWidth: "170px" }}>
                  <label htmlFor="search-groups" className="visually-hidden">
                    Cari grup kos, koordinator, atau kode invite
                  </label>
                  <IconSearch
                    size={15}
                    className="text-muted position-absolute"
                    style={{ left: "10px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
                  />
                  <input
                    id="search-groups"
                    type="search"
                    value={groupQuery}
                    onChange={(e) => {
                      setGroupQuery(e.target.value);
                      setGroupPage(1);
                    }}
                    placeholder="Cari nama kos / kode..."
                    className="form-control form-control-sm ps-4 w-100"
                  />
                </div>

                <div className="flex-grow-1 flex-sm-grow-0">
                  <label htmlFor="filter-groups" className="visually-hidden">
                    Filter keaktifan tagihan grup
                  </label>
                  <select
                    id="filter-groups"
                    value={groupFilter}
                    onChange={(e) => {
                      setGroupFilter(e.target.value as any);
                      setGroupPage(1);
                    }}
                    className="form-select form-select-sm w-100"
                  >
                    <option value="all">Semua Status</option>
                    <option value="active_bills">Ada Tagihan</option>
                    <option value="empty">Belum Ada Tagihan</option>
                  </select>
                </div>

                <div className="flex-grow-1 flex-sm-grow-0">
                  <label htmlFor="sort-groups" className="visually-hidden">
                    Urutkan daftar grup
                  </label>
                  <select
                    id="sort-groups"
                    value={groupSort}
                    onChange={(e) => setGroupSort(e.target.value as any)}
                    className="form-select form-select-sm w-100"
                  >
                    <option value="newest">Terbaru</option>
                    <option value="billed_desc">Tagihan Terbesar</option>
                    <option value="members_desc">Anggota Terbanyak</option>
                    <option value="name_asc">Nama A–Z</option>
                  </select>
                </div>
              </div>
            </div>

            {paginatedGroups.length === 0 ? (
              <div className="card-body text-center py-5">
                <div className="avatar avatar-lg bg-teal-lt rounded-circle mx-auto mb-3">
                  <IconBuildingCommunity size={28} />
                </div>
                <h3 className="h5 fw-bold mb-1">Tidak Ada Grup Kos yang Cocok</h3>
                <p className="text-secondary small mb-3">
                  Coba ubah kata kunci pencarian atau setel ulang filter status grup.
                </p>
                <button
                  type="button"
                  onClick={resetGroupFilters}
                  className="btn btn-sm btn-outline-teal d-inline-flex align-items-center gap-1"
                >
                  <IconRefresh size={15} />
                  <span>Reset Filter</span>
                </button>
              </div>
            ) : (
              <>
                <div className="table-responsive" style={{ maxHeight: "460px" }}>
                  <table className="table table-vcenter table-hover card-table admin-table m-0">
                    <thead>
                      <tr>
                        <th>Nama Grup Kos</th>
                        <th>Kode</th>
                        <th>Koordinator</th>
                        <th className="text-end">Penghuni</th>
                        <th className="text-end">Tagihan</th>
                        <th className="text-end">Total Tercatat</th>
                        <th className="text-end">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedGroups.map((g) => (
                        <tr key={g.id}>
                          <td>
                            <div className="fw-semibold text-dark">{g.groupName}</div>
                            <div className="text-muted small text-truncate" style={{ maxWidth: "220px" }}>
                              {g.description}
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-teal-lt text-teal font-monospace fw-bold">
                              {g.inviteCode}
                            </span>
                          </td>
                          <td className="text-secondary small">{g.coordinatorName}</td>
                          <td className="text-end tabular-nums fw-semibold">{g.memberCount}</td>
                          <td className="text-end tabular-nums">{g.expenseCount}</td>
                          <td className="text-end tabular-nums fw-semibold text-dark">
                            {formatRupiah(g.totalBilled)}
                          </td>
                          <td className="text-end">
                            <button
                              type="button"
                              onClick={() => setPendingConfirm({ kind: "delete_group", group: g })}
                              className="btn btn-icon btn-sm btn-outline-danger"
                              aria-label={`Hapus grup ${g.groupName}`}
                              title={`Hapus grup ${g.groupName}`}
                            >
                              <IconTrash size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Bar */}
                <div className="card-footer py-2 px-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
                  <span className="text-secondary small tabular-nums">
                    Menampilkan {(safeGroupPage - 1) * PAGE_SIZE + 1}–
                    {Math.min(safeGroupPage * PAGE_SIZE, filteredGroups.length)} dari{" "}
                    {filteredGroups.length} grup
                  </span>
                  <div className="btn-group btn-group-sm">
                    <button
                      type="button"
                      className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                      disabled={safeGroupPage <= 1}
                      onClick={() => setGroupPage((p) => Math.max(1, p - 1))}
                    >
                      <IconChevronLeft size={14} />
                      <span>Sebelumnya</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                      disabled={safeGroupPage >= groupTotalPages}
                      onClick={() => setGroupPage((p) => Math.min(groupTotalPages, p + 1))}
                    >
                      <span>Berikutnya</span>
                      <IconChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {/* Section 2: High-Density Table Pengguna & Peran (Overview & Users tab) */}
        {(activeModule === "overview" || activeModule === "users") && (
          <section className="card overflow-hidden" aria-labelledby="users-table-title">
            <div className="card-header p-3 border-bottom d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div>
                <h2 id="users-table-title" className="h4 fw-bold m-0">
                  Daftar Pengguna Platform ({filteredUsers.length})
                </h2>
                <p className="text-secondary small m-0">
                  Atur hak akses Administrator Platform dan pantau keikutsertaan grup.
                </p>
              </div>

              <div className="d-flex flex-wrap flex-xl-nowrap gap-2 align-items-center admin-toolbar">
                <div className="position-relative flex-grow-1 flex-sm-grow-0" style={{ minWidth: "170px" }}>
                  <label htmlFor="search-users" className="visually-hidden">
                    Cari nama pengguna atau nomor HP
                  </label>
                  <IconSearch
                    size={15}
                    className="text-muted position-absolute"
                    style={{ left: "10px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
                  />
                  <input
                    id="search-users"
                    type="search"
                    value={userQuery}
                    onChange={(e) => {
                      setUserQuery(e.target.value);
                      setUserPage(1);
                    }}
                    placeholder="Cari nama / no. HP..."
                    className="form-control form-control-sm ps-4 w-100"
                  />
                </div>

                <div className="flex-grow-1 flex-sm-grow-0">
                  <label htmlFor="filter-users" className="visually-hidden">
                    Filter peran pengguna
                  </label>
                  <select
                    id="filter-users"
                    value={userRoleFilter}
                    onChange={(e) => {
                      setUserRoleFilter(e.target.value as any);
                      setUserPage(1);
                    }}
                    className="form-select form-select-sm w-100"
                  >
                    <option value="all">Semua Peran</option>
                    <option value="super_admin">Super Admin</option>
                    <option value="user">Pengguna Reguler</option>
                  </select>
                </div>

                <div className="flex-grow-1 flex-sm-grow-0">
                  <label htmlFor="sort-users" className="visually-hidden">
                    Urutkan daftar pengguna
                  </label>
                  <select
                    id="sort-users"
                    value={userSort}
                    onChange={(e) => setUserSort(e.target.value as any)}
                    className="form-select form-select-sm w-100"
                  >
                    <option value="newest">Terbaru</option>
                    <option value="name_asc">Nama A–Z</option>
                    <option value="groups_desc">Grup Terbanyak</option>
                  </select>
                </div>
              </div>
            </div>

            {paginatedUsers.length === 0 ? (
              <div className="card-body text-center py-5">
                <div className="avatar avatar-lg bg-blue-lt rounded-circle mx-auto mb-3">
                  <IconUsers size={28} />
                </div>
                <h3 className="h5 fw-bold mb-1">Pengguna Tidak Ditemukan</h3>
                <p className="text-secondary small mb-3">
                  Tidak ada pengguna yang cocok dengan kriteria pencarian saat ini.
                </p>
                <button
                  type="button"
                  onClick={resetUserFilters}
                  className="btn btn-sm btn-outline-teal d-inline-flex align-items-center gap-1"
                >
                  <IconRefresh size={15} />
                  <span>Reset Filter</span>
                </button>
              </div>
            ) : (
              <>
                <div className="table-responsive" style={{ maxHeight: "460px" }}>
                  <table className="table table-vcenter table-hover card-table admin-table m-0">
                    <thead>
                      <tr>
                        <th>Nama Lengkap</th>
                        <th>No. HP / WA</th>
                        <th>Peran</th>
                        <th className="text-end">Grup</th>
                        <th>Terdaftar</th>
                        <th className="text-end">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedUsers.map((u) => {
                        const isSelf = u.id === currentUserId;
                        const nextRole = u.role === "super_admin" ? "user" : "super_admin";
                        return (
                          <tr key={u.id}>
                            <td>
                              <div className="fw-semibold text-dark d-flex align-items-center gap-2">
                                <span className="text-truncate" style={{ maxWidth: "150px" }} title={u.fullName}>
                                  {u.fullName}
                                </span>
                                {isSelf && (
                                  <span className="badge bg-azure-lt text-azure flex-shrink-0">Anda</span>
                                )}
                              </div>
                            </td>
                            <td className="text-secondary small tabular-nums text-nowrap">{u.phoneNumber}</td>
                            <td className="text-nowrap">
                              {u.role === "super_admin" ? (
                                <span className="badge bg-teal text-white d-inline-flex align-items-center gap-1">
                                  <IconShield size={12} />
                                  <span>Super Admin</span>
                                </span>
                              ) : (
                                <span className="badge bg-secondary-lt">Pengguna</span>
                              )}
                            </td>
                            <td className="text-end tabular-nums fw-semibold">{u.groupsCount}</td>
                            <td className="text-secondary small tabular-nums text-nowrap">
                              {formatDateIndo(u.createdAt)}
                            </td>
                            <td className="text-end">
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() =>
                                  setPendingConfirm({
                                    kind: "change_role",
                                    user: u,
                                    nextRole,
                                  })
                                }
                                className={`btn btn-sm ${
                                  u.role === "super_admin"
                                    ? "btn-outline-danger"
                                    : "btn-outline-teal"
                                } d-inline-flex align-items-center gap-1`}
                                aria-label={
                                  u.role === "super_admin"
                                    ? `Cabut peran Super Admin dari ${u.fullName}`
                                    : `Jadikan ${u.fullName} sebagai Super Admin`
                                }
                                title={
                                  isSelf
                                    ? "Tidak dapat mengubah peran akun sendiri"
                                    : u.role === "super_admin"
                                    ? "Turunkan ke Pengguna Reguler"
                                    : "Jadikan Super Admin"
                                }
                              >
                                {u.role === "super_admin" ? (
                                  <>
                                    <IconShieldOff size={14} />
                                    <span className="d-none d-sm-inline">Turunkan</span>
                                  </>
                                ) : (
                                  <>
                                    <IconShield size={14} />
                                    <span className="d-none d-sm-inline">Jadikan Admin</span>
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Bar */}
                <div className="card-footer py-2 px-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
                  <span className="text-secondary small tabular-nums">
                    Menampilkan {(safeUserPage - 1) * PAGE_SIZE + 1}–
                    {Math.min(safeUserPage * PAGE_SIZE, filteredUsers.length)} dari{" "}
                    {filteredUsers.length} pengguna
                  </span>
                  <div className="btn-group btn-group-sm">
                    <button
                      type="button"
                      className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                      disabled={safeUserPage <= 1}
                      onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                    >
                      <IconChevronLeft size={14} />
                      <span>Sebelumnya</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                      disabled={safeUserPage >= userTotalPages}
                      onClick={() => setUserPage((p) => Math.min(userTotalPages, p + 1))}
                    >
                      <span>Berikutnya</span>
                      <IconChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        )}
      </div>

      {/* Accessible Confirmation Dialog (Safe default focus on Batal) */}
      {pendingConfirm && (
        <div
          className="modal modal-blur fade show d-block"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg border-0">
              <div className="modal-header border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <span
                    className={`badge p-2 rounded-circle ${
                      pendingConfirm.kind === "delete_group" ||
                      pendingConfirm.nextRole === "user"
                        ? "bg-danger-lt text-danger"
                        : "bg-teal-lt text-teal"
                    }`}
                  >
                    <IconAlertTriangle size={20} />
                  </span>
                  <h2 id="confirm-modal-title" className="modal-title h5 fw-bold m-0">
                    {pendingConfirm.kind === "delete_group"
                      ? "Konfirmasi Hapus Grup Kos"
                      : "Konfirmasi Perubahan Peran"}
                  </h2>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  disabled={isMutating}
                  onClick={() => setPendingConfirm(null)}
                  aria-label="Tutup dialog"
                />
              </div>

              <div className="modal-body p-4">
                {pendingConfirm.kind === "delete_group" ? (
                  <>
                    <p className="mb-2 text-dark">
                      Anda akan menghapus grup{" "}
                      <strong>{pendingConfirm.group.groupName}</strong> (kode{" "}
                      <code>{pendingConfirm.group.inviteCode}</code>) secara permanen.
                    </p>
                    <p className="text-secondary small mb-0">
                      Dampak: seluruh data keanggotaan ({pendingConfirm.group.memberCount} penghuni) dan{" "}
                      {pendingConfirm.group.expenseCount} riwayat tagihan sebesar{" "}
                      <strong>{formatRupiah(pendingConfirm.group.totalBilled)}</strong> akan ikut terhapus dan tidak dapat dipulihkan.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mb-2 text-dark">
                      Ubah hak akses pengguna{" "}
                      <strong>{pendingConfirm.user.fullName}</strong> menjadi{" "}
                      <strong>
                        {pendingConfirm.nextRole === "super_admin"
                          ? "Super Admin"
                          : "Pengguna Reguler"}
                      </strong>
                      ?
                    </p>
                    <p className="text-secondary small mb-0">
                      {pendingConfirm.nextRole === "super_admin"
                        ? "Pengguna ini akan mendapatkan akses penuh ke Panel Super Admin untuk memantau seluruh grup kos dan akun platform."
                        : "Pengguna ini tidak lagi dapat mengakses halaman /admin dan hanya menggunakan dashboard kos biasa."}
                    </p>
                  </>
                )}
              </div>

              <div className="modal-footer border-top">
                <button
                  ref={cancelBtnRef}
                  type="button"
                  className="btn btn-secondary"
                  disabled={isMutating}
                  onClick={() => setPendingConfirm(null)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={executeConfirmedAction}
                  className={`btn ${
                    pendingConfirm.kind === "delete_group" ||
                    pendingConfirm.nextRole === "user"
                      ? "btn-danger"
                      : "btn-teal"
                  }`}
                >
                  {isMutating
                    ? "Memproses..."
                    : pendingConfirm.kind === "delete_group"
                    ? "Hapus Grup Permanen"
                    : "Simpan Perubahan Peran"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
