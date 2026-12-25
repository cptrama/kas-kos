"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ExpenseWithItems, deleteExpenseAction } from "@/app/actions/expense";
import { formatRupiah, formatDateIndo } from "@/lib/utils";
import { showToast, showLoading } from "@/components/ui/ToastNotification";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge";
import { ActionButton } from "@/components/ui/ActionButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ModalShell } from "@/components/ui/ModalShell";
import PaymentProofModal, { PaymentProofModalItem } from "@/components/dashboard/PaymentProofModal";
import UploadProofModal, { UploadProofModalItem } from "@/components/dashboard/UploadProofModal";
import ExpenseReceiptModal from "@/components/dashboard/ExpenseReceiptModal";
import {
  IconBolt,
  IconWifi,
  IconDroplet,
  IconFlame,
  IconTrash,
  IconToolsKitchen2,
  IconReceipt2,
  IconCheck,
  IconClock,
  IconAlertCircle,
  IconChevronDown,
  IconChevronUp,
  IconPlus,
  IconReceiptOff,
  IconTrashX,
  IconUser,
  IconShieldCheck,
  IconPhoto,
  IconUpload,
  IconSearch,
} from "@tabler/icons-react";

interface ExpenseTableProps {
  expenses: ExpenseWithItems[];
  isAdmin: boolean;
  currentUserId?: string | null;
  onOpenCreateModal: () => void;
}

export default function ExpenseTable({
  expenses: initialExpenses,
  isAdmin,
  currentUserId,
  onOpenCreateModal,
}: ExpenseTableProps) {
  const router = useRouter();
  const [expensesList, setExpensesList] = useState<ExpenseWithItems[]>(initialExpenses);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "waiting" | "paid">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedExpenseId, setExpandedExpenseId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expenseToDelete, setExpenseToDelete] = useState<{ id: string; title: string } | null>(null);
  const [selectedProofItem, setSelectedProofItem] = useState<PaymentProofModalItem | null>(null);
  const [selectedUploadItem, setSelectedUploadItem] = useState<UploadProofModalItem | null>(null);
  const [selectedReceiptExpense, setSelectedReceiptExpense] = useState<ExpenseWithItems | null>(null);

  useEffect(() => {
    setExpensesList(initialExpenses);
  }, [initialExpenses]);

  function getCategoryInfo(category: string) {
    switch (category) {
      case "listrik":
        return { label: "Listrik / PLN", icon: IconBolt, colorClass: "text-warning" };
      case "wifi":
        return { label: "WiFi & Internet", icon: IconWifi, colorClass: "text-blue" };
      case "air_galon":
        return { label: "Air Galon", icon: IconDroplet, colorClass: "text-cyan" };
      case "gas_lpg":
        return { label: "Gas LPG", icon: IconFlame, colorClass: "text-orange" };
      case "kebersihan":
        return { label: "Kebersihan", icon: IconTrash, colorClass: "text-green" };
      case "konsumsi":
        return { label: "Konsumsi / Dapur", icon: IconToolsKitchen2, colorClass: "text-purple" };
      default:
        return { label: "Lainnya", icon: IconReceipt2, colorClass: "text-secondary" };
    }
  }

  function getExpenseOverallStatus(exp: ExpenseWithItems): {
    status: "pending" | "waiting" | "paid";
    label: string;
    tone: StatusTone;
  } {
    if (!exp.billItems || exp.billItems.length === 0) {
      return { status: "pending", label: "Belum Bayar", tone: "danger" };
    }
    const allPaid = exp.billItems.every((item) => item.status === "paid");
    if (allPaid) {
      return { status: "paid", label: "Lunas", tone: "success" };
    }
    const hasWaiting = exp.billItems.some((item) => item.status === "waiting_approval");
    if (hasWaiting) {
      return { status: "waiting", label: "Menunggu Verifikasi", tone: "warning" };
    }
    return { status: "pending", label: "Belum Bayar", tone: "danger" };
  }

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expensesList.filter((exp) => {
      const overall = getExpenseOverallStatus(exp);
      const matchesStatus = filterStatus === "all" || overall.status === filterStatus;
      if (!matchesStatus) return false;
      if (!q) return true;
      const catLabel = getCategoryInfo(exp.category).label.toLowerCase();
      return (
        exp.title.toLowerCase().includes(q) ||
        catLabel.includes(q) ||
        (exp.description && exp.description.toLowerCase().includes(q))
      );
    });
  }, [expensesList, filterStatus, searchQuery]);

  const pendingCount = expensesList.filter((e) => getExpenseOverallStatus(e).status === "pending").length;
  const waitingCount = expensesList.filter((e) => getExpenseOverallStatus(e).status === "waiting").length;
  const paidCount = expensesList.filter((e) => getExpenseOverallStatus(e).status === "paid").length;

  async function confirmDeleteExpense() {
    if (!expenseToDelete) return;
    setDeletingId(expenseToDelete.id);
    showLoading(true);
    const formData = new FormData();
    formData.append("expense_id", expenseToDelete.id);
    const res = await deleteExpenseAction(formData);
    showLoading(false);
    setDeletingId(null);
    const targetTitle = expenseToDelete.title;
    setExpenseToDelete(null);
    if (res && !res.success) {
      showToast("danger", res.error || "Gagal menghapus tagihan.");
    } else {
      showToast("success", `Tagihan "${targetTitle}" berhasil dihapus.`);
    }
  }

  function toggleExpand(id: string) {
    setExpandedExpenseId((prev) => (prev === id ? null : id));
  }

  function renderStatusIcon(status: "pending" | "waiting" | "paid") {
    if (status === "paid") return <IconCheck size={13} />;
    if (status === "waiting") return <IconClock size={13} />;
    return <IconAlertCircle size={13} />;
  }

  const expandedExpense = expandedExpenseId
    ? expensesList.find((e) => e.id === expandedExpenseId) || null
    : null;

  return (
    <section aria-label="Daftar Tagihan dan Pengeluaran Kas">
      <SurfaceCard elevation="elevated" padding="none">
        {/* Header Tabel & Pencarian */}
        <div className="p-3 p-md-4 border-bottom">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2">
                <IconReceipt2 size={20} className="text-teal" />
                <h2 className="h3 m-0 fw-bold text-dark">Daftar Tagihan &amp; Pengeluaran Kas</h2>
              </div>
              <p className="text-secondary small m-0 mt-1">
                Pantau status pelunasan iuran bersama dan verifikasi bukti pembayaran kamar kos.
              </p>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              {expensesList.length > 0 && (
                <div className="input-group input-group-flat" style={{ minWidth: "220px" }}>
                  <span className="input-group-text ps-3">
                    <IconSearch size={16} />
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="form-control form-control-sm"
                    placeholder="Cari tagihan atau kategori..."
                    aria-label="Cari tagihan"
                  />
                </div>
              )}

              {isAdmin && (
                <ActionButton
                  variant="primary"
                  size="sm"
                  className="kk-btn-compact"
                  leftIcon={<IconPlus size={16} />}
                  onClick={onOpenCreateModal}
                >
                  Tambah Tagihan
                </ActionButton>
              )}
            </div>
          </div>
        </div>

        {/* Tab Filter Status */}
        <div className="px-3 px-md-4 py-2 border-bottom kk-surface-subtle rounded-0 border-start-0 border-end-0 border-top-0">
          <div className="d-flex flex-wrap gap-1" role="tablist" aria-label="Filter status tagihan">
            <button
              type="button"
              role="tab"
              aria-selected={filterStatus === "all"}
              className={`kk-nav-link ${filterStatus === "all" ? "is-active" : ""}`}
              onClick={() => setFilterStatus("all")}
            >
              Semua (<span className="tabular-nums">{expensesList.length}</span>)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterStatus === "pending"}
              className={`kk-nav-link ${filterStatus === "pending" ? "is-active" : ""}`}
              onClick={() => setFilterStatus("pending")}
            >
              Belum Bayar (<span className="tabular-nums">{pendingCount}</span>)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterStatus === "waiting"}
              className={`kk-nav-link ${filterStatus === "waiting" ? "is-active" : ""}`}
              onClick={() => setFilterStatus("waiting")}
            >
              Menunggu Verifikasi (<span className="tabular-nums">{waitingCount}</span>)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterStatus === "paid"}
              className={`kk-nav-link ${filterStatus === "paid" ? "is-active" : ""}`}
              onClick={() => setFilterStatus("paid")}
            >
              Lunas (<span className="tabular-nums">{paidCount}</span>)
            </button>
          </div>
        </div>

        {/* Empty / Zero-match State */}
        {filteredExpenses.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<IconReceiptOff size={28} />}
              title={
                expensesList.length === 0
                  ? "Belum Ada Tagihan Pengeluaran"
                  : "Tidak Ada Tagihan yang Cocok"
              }
              description={
                expensesList.length === 0
                  ? "Kamar kos ini belum memiliki catatan iuran bersama. Tambahkan pengeluaran pertama untuk membaginya rata ke seluruh penghuni."
                  : "Ubah kata kunci pencarian atau pilih filter status lain untuk melihat daftar tagihan."
              }
              action={
                expensesList.length === 0 ? (
                  isAdmin ? (
                    <ActionButton
                      variant="primary"
                      size="md"
                      leftIcon={<IconPlus size={17} />}
                      onClick={onOpenCreateModal}
                    >
                      Buat Tagihan Pertama
                    </ActionButton>
                  ) : undefined
                ) : (
                  <ActionButton
                    variant="secondary"
                    size="sm"
                    className="kk-btn-compact"
                    onClick={() => {
                      setFilterStatus("all");
                      setSearchQuery("");
                    }}
                  >
                    Tampilkan Semua Tagihan
                  </ActionButton>
                )
              }
            />
          </div>
        ) : (
          <>
            {/* Tampilan Desktop (>= lg): Tabel Operasional */}
            <div className="d-none d-lg-block table-responsive">
              <table className="table table-vcenter table-hover m-0">
                <thead>
                  <tr>
                    <th>Pengeluaran &amp; Kategori</th>
                    <th>Jatuh Tempo</th>
                    <th>Total Nominal</th>
                    <th>Porsi / Orang</th>
                    <th>Status</th>
                    <th>Pelunasan</th>
                    <th className="text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((exp) => {
                    const cat = getCategoryInfo(exp.category);
                    const overall = getExpenseOverallStatus(exp);
                    const CatIcon = cat.icon;
                    const isExpanded = expandedExpenseId === exp.id;
                    const paidItems = exp.billItems.filter((i) => i.status === "paid").length;
                    const totalItems = exp.billItems.length;
                    const progressPct = totalItems > 0 ? Math.round((paidItems / totalItems) * 100) : 0;
                    const perPersonAmount = exp.billItems.length > 0 ? exp.billItems[0].splitAmount : 0;

                    return (
                      <tr key={exp.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <span className={`flex-shrink-0 ${cat.colorClass}`}>
                              <CatIcon size={18} />
                            </span>
                            <div className="min-w-0">
                              <div className="fw-bold text-dark">{exp.title}</div>
                              <div className="small text-secondary d-flex align-items-center gap-2">
                                <span>{cat.label}</span>
                                {exp.description && (
                                  <span className="text-truncate" style={{ maxWidth: "200px" }}>
                                    · {exp.description}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="small text-secondary tabular-nums">
                          {formatDateIndo(exp.dueDate)}
                        </td>

                        <td className="fw-bold text-dark tabular-nums">
                          {formatRupiah(exp.totalAmount)}
                        </td>

                        <td className="text-teal fw-semibold small tabular-nums">
                          {formatRupiah(perPersonAmount)}
                        </td>

                        <td>
                          <StatusBadge tone={overall.tone} icon={renderStatusIcon(overall.status)}>
                            {overall.label}
                          </StatusBadge>
                        </td>

                        <td style={{ minWidth: "150px" }}>
                          <div className="d-flex align-items-center gap-2">
                            <div className="progress progress-xs flex-grow-1">
                              <div
                                className={`progress-bar kk-progress-animated ${progressPct === 100 ? "bg-green" : "bg-teal"}`}
                                style={{ width: `${progressPct}%` }}
                              />
                            </div>
                            <span className="small text-secondary fw-medium tabular-nums">
                              {paidItems}/{totalItems}
                            </span>
                          </div>
                        </td>

                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-1">
                            {exp.proofImageUrl ? (
                              <button
                                type="button"
                                className="btn btn-outline-teal btn-sm d-inline-flex align-items-center gap-1"
                                onClick={() => setSelectedReceiptExpense(exp)}
                                title="Lihat struk pembelian resmi"
                              >
                                <IconReceipt2 size={15} />
                                <span className="d-none d-lg-inline">Struk</span>
                              </button>
                            ) : isAdmin ? (
                              <button
                                type="button"
                                className="btn btn-outline-teal btn-sm d-inline-flex align-items-center gap-1"
                                onClick={() => setSelectedReceiptExpense(exp)}
                                title="Unggah struk pembelian kas"
                              >
                                <IconUpload size={14} />
                                <span className="d-none d-lg-inline">Unggah Struk</span>
                              </button>
                            ) : null}

                            <button
                              type="button"
                              className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                              onClick={() => toggleExpand(exp.id)}
                              aria-expanded={isExpanded}
                              title="Lihat rincian pembayaran per anggota"
                            >
                              <span>Rincian</span>
                              {isExpanded ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />}
                            </button>

                            {isAdmin && (
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => setExpenseToDelete({ id: exp.id, title: exp.title })}
                                disabled={deletingId === exp.id}
                                aria-label={`Hapus tagihan ${exp.title}`}
                                title="Hapus tagihan ini"
                              >
                                {deletingId === exp.id ? (
                                  <span className="spinner-border spinner-border-sm" role="status" />
                                ) : (
                                  <IconTrashX size={15} />
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Tampilan Mobile & Tablet (< lg): Card Reflow tanpa scroll horizontal */}
            <div className="d-lg-none p-3 d-flex flex-column gap-3">
              {filteredExpenses.map((exp) => {
                const cat = getCategoryInfo(exp.category);
                const overall = getExpenseOverallStatus(exp);
                const CatIcon = cat.icon;
                const isExpanded = expandedExpenseId === exp.id;
                const paidItems = exp.billItems.filter((i) => i.status === "paid").length;
                const totalItems = exp.billItems.length;
                const progressPct = totalItems > 0 ? Math.round((paidItems / totalItems) * 100) : 0;
                const perPersonAmount = exp.billItems.length > 0 ? exp.billItems[0].splitAmount : 0;

                return (
                  <div key={exp.id} className="kk-surface p-3 d-flex flex-column gap-2">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div className="d-flex align-items-start gap-2 min-w-0">
                        <CatIcon size={18} className={`${cat.colorClass} mt-1 flex-shrink-0`} />
                        <div className="min-w-0">
                          <div className="fw-bold text-dark">{exp.title}</div>
                          <div className="small text-secondary">
                            {cat.label} · {formatDateIndo(exp.dueDate)}
                          </div>
                        </div>
                      </div>
                      <StatusBadge tone={overall.tone} icon={renderStatusIcon(overall.status)}>
                        {overall.label}
                      </StatusBadge>
                    </div>

                    {exp.description && (
                      <div className="small text-secondary">{exp.description}</div>
                    )}

                    <div className="d-flex justify-content-between align-items-baseline pt-2 border-top">
                      <div>
                        <div className="text-muted" style={{ fontSize: "11px" }}>Total Tagihan</div>
                        <div className="fw-bold text-dark tabular-nums">{formatRupiah(exp.totalAmount)}</div>
                      </div>
                      <div className="text-end">
                        <div className="text-muted" style={{ fontSize: "11px" }}>Porsi / Orang</div>
                        <div className="fw-semibold text-teal tabular-nums">{formatRupiah(perPersonAmount)}</div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <div className="progress progress-xs flex-grow-1">
                        <div
                          className={`progress-bar kk-progress-animated ${progressPct === 100 ? "bg-green" : "bg-teal"}`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className="small text-secondary tabular-nums">
                        {paidItems}/{totalItems} lunas
                      </span>
                    </div>

                    <div className="d-flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        className="btn btn-outline-secondary kk-btn kk-btn-compact flex-grow-1"
                        onClick={() => toggleExpand(exp.id)}
                        aria-expanded={isExpanded}
                      >
                        <span>{isExpanded ? "Tutup Rincian" : "Lihat Rincian"}</span>
                        {isExpanded ? <IconChevronUp size={15} /> : <IconChevronDown size={15} />}
                      </button>

                      {(exp.proofImageUrl || isAdmin) && (
                        <button
                          type="button"
                          className="btn btn-outline-teal kk-btn kk-btn-compact"
                          onClick={() => setSelectedReceiptExpense(exp)}
                        >
                          {exp.proofImageUrl ? <IconReceipt2 size={15} /> : <IconUpload size={15} />}
                          <span>{exp.proofImageUrl ? "Struk" : "Unggah Struk"}</span>
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          className="btn btn-outline-danger kk-btn kk-icon-btn"
                          onClick={() => setExpenseToDelete({ id: exp.id, title: exp.title })}
                          disabled={deletingId === exp.id}
                          aria-label={`Hapus tagihan ${exp.title}`}
                        >
                          {deletingId === exp.id ? (
                            <span className="spinner-border spinner-border-sm" role="status" />
                          ) : (
                            <IconTrashX size={16} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Panel Rincian Breakdown per Anggota */}
        {expandedExpense && (
          <div className="p-3 p-md-4 border-top kk-surface-subtle rounded-0 border-start-0 border-end-0 border-bottom-0 kk-panel-reveal">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <h3 className="h4 fw-bold m-0 text-dark">
                Rincian Pelunasan: <span className="text-teal">{expandedExpense.title}</span>
              </h3>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setExpandedExpenseId(null)}
              >
                Tutup Rincian
              </button>
            </div>

            {/* Banner Transparansi Struk Pembelian Koordinator */}
            <div className="kk-surface p-3 mb-3">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div className="min-w-0">
                  <div className="fw-bold text-dark d-flex align-items-center gap-2">
                    <IconShieldCheck
                      size={18}
                      className={expandedExpense.proofImageUrl ? "text-teal" : "text-secondary"}
                    />
                    <span>
                      {expandedExpense.proofImageUrl
                        ? "Struk Pembelian Kas Terlampir"
                        : "Struk Pembelian Kas Belum Dilampirkan"}
                    </span>
                  </div>
                  {expandedExpense.receiptNotes ? (
                    <div className="small text-secondary mt-1">
                      Catatan / Kode:{" "}
                      <span className="font-monospace fw-bold text-dark">
                        {expandedExpense.receiptNotes}
                      </span>
                    </div>
                  ) : (
                    <div className="small text-secondary mt-1">
                      {expandedExpense.proofImageUrl
                        ? "Struk resmi koordinator dapat diperiksa oleh seluruh penghuni kos."
                        : isAdmin
                        ? "Lampirkan foto struk atau kuitansi pembelian setelah dana terealisasi."
                        : "Menunggu koordinator melampirkan foto struk atau kuitansi pembelian."}
                    </div>
                  )}
                </div>

                <ActionButton
                  variant={expandedExpense.proofImageUrl ? "primary" : "outline-primary"}
                  size="sm"
                  className="kk-btn-compact"
                  leftIcon={
                    expandedExpense.proofImageUrl ? (
                      <IconReceipt2 size={15} />
                    ) : (
                      <IconUpload size={15} />
                    )
                  }
                  onClick={() => setSelectedReceiptExpense(expandedExpense)}
                >
                  {expandedExpense.proofImageUrl
                    ? "Lihat Struk Pembelian"
                    : isAdmin
                    ? "Unggah Struk Pembelian"
                    : "Periksa Status Struk"}
                </ActionButton>
              </div>
            </div>

            {/* Kartu Rincian per Roommate */}
            <div className="row g-2">
              {expandedExpense.billItems.map((item) => {
                let tone: StatusTone = "danger";
                let statusText = "Belum Bayar";
                let StatusIcon = IconAlertCircle;

                if (item.status === "paid") {
                  tone = "success";
                  statusText = "Lunas";
                  StatusIcon = IconCheck;
                } else if (item.status === "waiting_approval") {
                  tone = "warning";
                  statusText = "Menunggu Approval";
                  StatusIcon = IconClock;
                }

                return (
                  <div key={item.id} className="col-md-6 col-lg-4">
                    <SurfaceCard elevation="flat" padding="sm" className="h-100">
                      <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                        <div className="d-flex align-items-center gap-2 min-w-0">
                          <span className="avatar avatar-xs bg-light border rounded-circle text-secondary flex-shrink-0">
                            <IconUser size={13} />
                          </span>
                          <div className="fw-semibold text-dark text-truncate">
                            {item.userProfile?.fullName || "Roommate"}
                          </div>
                        </div>
                        <StatusBadge tone={tone} icon={<StatusIcon size={12} />}>
                          {statusText}
                        </StatusBadge>
                      </div>

                      <div className="d-flex justify-content-between text-secondary small">
                        <span>Nominal Porsi</span>
                        <span className="fw-bold text-dark tabular-nums">
                          {formatRupiah(item.splitAmount)}
                        </span>
                      </div>

                      {item.paidAt && (
                        <div className="d-flex justify-content-between text-secondary small mt-1">
                          <span>Tanggal Bayar</span>
                          <span className="tabular-nums">{formatDateIndo(item.paidAt)}</span>
                        </div>
                      )}

                      <div className="mt-2 pt-2 border-top">
                        {item.status === "waiting_approval" ? (
                          <button
                            type="button"
                            className="btn btn-warning btn-sm w-100 d-flex align-items-center justify-content-center gap-1 fw-semibold"
                            onClick={() =>
                              setSelectedProofItem({
                                id: item.id,
                                userName: item.userProfile?.fullName || "Roommate",
                                userPhone: item.userProfile?.phoneNumber,
                                expenseTitle: expandedExpense.title,
                                splitAmount: item.splitAmount,
                                status: item.status,
                                proofImageUrl: item.proofImageUrl,
                                paidAt: item.paidAt,
                                notes: item.notes,
                              })
                            }
                          >
                            <IconShieldCheck size={15} />
                            <span>Periksa Bukti &amp; Verifikasi</span>
                          </button>
                        ) : item.proofImageUrl ? (
                          <button
                            type="button"
                            className="btn btn-outline-teal btn-sm w-100 d-flex align-items-center justify-content-center gap-1"
                            onClick={() =>
                              setSelectedProofItem({
                                id: item.id,
                                userName: item.userProfile?.fullName || "Roommate",
                                userPhone: item.userProfile?.phoneNumber,
                                expenseTitle: expandedExpense.title,
                                splitAmount: item.splitAmount,
                                status: item.status,
                                proofImageUrl: item.proofImageUrl,
                                paidAt: item.paidAt,
                                notes: item.notes,
                              })
                            }
                          >
                            <IconPhoto size={15} />
                            <span>Lihat Bukti Transfer</span>
                          </button>
                        ) : item.status === "pending" && currentUserId && item.userId === currentUserId ? (
                          <button
                            type="button"
                            className="btn btn-teal btn-sm w-100 d-flex align-items-center justify-content-center gap-1 fw-semibold"
                            onClick={() =>
                              setSelectedUploadItem({
                                id: item.id,
                                expenseTitle: expandedExpense.title,
                                splitAmount: item.splitAmount,
                              })
                            }
                          >
                            <IconUpload size={15} />
                            <span>Upload Bukti Bayar</span>
                          </button>
                        ) : isAdmin && item.status === "pending" ? (
                          <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm w-100 d-flex align-items-center justify-content-center gap-1"
                            onClick={() =>
                              setSelectedProofItem({
                                id: item.id,
                                userName: item.userProfile?.fullName || "Roommate",
                                userPhone: item.userProfile?.phoneNumber,
                                expenseTitle: expandedExpense.title,
                                splitAmount: item.splitAmount,
                                status: item.status,
                                proofImageUrl: item.proofImageUrl,
                                paidAt: item.paidAt,
                                notes: item.notes,
                              })
                            }
                          >
                            <IconCheck size={15} />
                            <span>Verifikasi Pelunasan</span>
                          </button>
                        ) : (
                          <div className="text-muted small text-center py-1">Belum ada bukti</div>
                        )}
                      </div>
                    </SurfaceCard>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </SurfaceCard>

      {/* Modal Pratinjau Bukti Transfer & Approval Koordinator */}
      <PaymentProofModal
        isOpen={!!selectedProofItem}
        item={selectedProofItem}
        isAdmin={isAdmin}
        onClose={() => setSelectedProofItem(null)}
      />

      {/* Modal Upload Bukti Transfer Roommate */}
      <UploadProofModal
        isOpen={!!selectedUploadItem}
        item={selectedUploadItem}
        onClose={() => setSelectedUploadItem(null)}
      />

      {/* Modal Transparansi Struk Pembelian Koordinator */}
      <ExpenseReceiptModal
        isOpen={!!selectedReceiptExpense}
        expense={selectedReceiptExpense}
        isAdmin={isAdmin}
        onClose={() => setSelectedReceiptExpense(null)}
        onSuccess={(updatedData) => {
          if (selectedReceiptExpense) {
            setExpensesList((prev) =>
              prev.map((e) =>
                e.id === selectedReceiptExpense.id
                  ? {
                      ...e,
                      proofImageUrl: updatedData.proofImageUrl || e.proofImageUrl,
                      receiptNotes:
                        updatedData.receiptNotes !== undefined
                          ? updatedData.receiptNotes
                          : e.receiptNotes,
                    }
                  : e
              )
            );
          }
          setSelectedReceiptExpense(null);
          showToast(
            "success",
            updatedData.message || "Bukti struk pembelian berhasil disimpan dan dipublikasikan!"
          );
          router.refresh();
        }}
      />

      {/* Modal Konfirmasi Hapus Tagihan via ModalShell */}
      <ModalShell
        isOpen={Boolean(expenseToDelete)}
        onClose={() => setExpenseToDelete(null)}
        title="Hapus Tagihan?"
        size="sm"
        statusAccent="danger"
        isBusy={Boolean(deletingId)}
        headerIcon={<IconAlertCircle size={20} className="text-danger" />}
        footer={
          <div className="w-100 d-flex gap-2">
            <ActionButton
              variant="secondary"
              size="sm"
              className="kk-btn-compact flex-grow-1"
              disabled={Boolean(deletingId)}
              onClick={() => setExpenseToDelete(null)}
            >
              Batal
            </ActionButton>
            <ActionButton
              variant="danger"
              size="sm"
              className="kk-btn-compact flex-grow-1"
              isLoading={Boolean(deletingId)}
              loadingText="Menghapus..."
              leftIcon={<IconTrashX size={15} />}
              onClick={confirmDeleteExpense}
            >
              Hapus
            </ActionButton>
          </div>
        }
      >
        <p className="text-secondary small m-0">
          Apakah Anda yakin ingin menghapus tagihan{" "}
          <strong className="text-dark">&ldquo;{expenseToDelete?.title}&rdquo;</strong>? Seluruh
          data patungan anggota dan bukti pembayaran yang terhubung akan ikut terhapus permanen.
        </p>
      </ModalShell>
    </section>
  );
}
