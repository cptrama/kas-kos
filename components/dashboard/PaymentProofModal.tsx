"use client";

import { useState } from "react";
import { approvePaymentAction, rejectPaymentAction } from "@/app/actions/expense";
import { formatRupiah, formatDateIndo } from "@/lib/utils";
import { showToast } from "@/components/ui/ToastNotification";
import { ModalShell } from "@/components/ui/ModalShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionButton } from "@/components/ui/ActionButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormField } from "@/components/ui/FormField";
import {
  IconCheck,
  IconX,
  IconShieldCheck,
  IconClock,
  IconAlertCircle,
  IconExternalLink,
  IconUser,
  IconPhoto,
} from "@tabler/icons-react";

export interface PaymentProofModalItem {
  id: string;
  userName: string;
  userPhone?: string | null;
  expenseTitle: string;
  splitAmount: number;
  status: "pending" | "waiting_approval" | "paid";
  proofImageUrl?: string | null;
  paidAt?: string | null;
  notes?: string | null;
}

interface PaymentProofModalProps {
  item: PaymentProofModalItem | null;
  isOpen: boolean;
  isAdmin: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function PaymentProofModal({
  item,
  isOpen,
  isAdmin,
  onClose,
  onSuccess,
}: PaymentProofModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);

  async function handleApprove() {
    if (!item) return;
    setIsLoading(true);

    const formData = new FormData();
    formData.append("bill_item_id", item.id);

    const res = await approvePaymentAction(formData);
    setIsLoading(false);

    if (!res?.success) {
      showToast("danger", res?.error || "Gagal memverifikasi pembayaran.");
    } else {
      showToast("success", res.message || "Pembayaran berhasil diverifikasi!");
      if (onSuccess) onSuccess();
      onClose();
    }
  }

  async function handleReject() {
    if (!item) return;
    setIsLoading(true);

    const formData = new FormData();
    formData.append("bill_item_id", item.id);
    formData.append("reason", rejectReason || "Bukti transfer tidak valid atau belum masuk.");

    const res = await rejectPaymentAction(formData);
    setIsLoading(false);

    if (!res?.success) {
      showToast("danger", res?.error || "Gagal menolak verifikasi.");
    } else {
      showToast("success", res.message || "Status dikembalikan ke Belum Bayar.");
      if (onSuccess) onSuccess();
      setShowRejectInput(false);
      onClose();
    }
  }

  return (
    <ModalShell
      isOpen={Boolean(isOpen && item)}
      onClose={onClose}
      title="Verifikasi Bukti Transfer Pembayaran"
      subtitle={item ? `Tagihan: ${item.expenseTitle}` : undefined}
      size="lg"
      isBusy={isLoading}
      headerIcon={<IconShieldCheck size={20} className="text-teal" />}
      footer={
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 w-100">
          <ActionButton
            variant="secondary"
            size="sm"
            className="kk-btn-compact"
            onClick={onClose}
            disabled={isLoading}
          >
            Tutup
          </ActionButton>

          {item && isAdmin && item.status !== "paid" && (
            <div className="d-flex gap-2 flex-wrap">
              {!showRejectInput && item.proofImageUrl && (
                <ActionButton
                  variant="danger"
                  size="sm"
                  className="kk-btn-compact"
                  leftIcon={<IconX size={15} />}
                  onClick={() => setShowRejectInput(true)}
                  disabled={isLoading}
                >
                  Tolak Bukti
                </ActionButton>
              )}

              <ActionButton
                variant="primary"
                size="sm"
                className="kk-btn-compact"
                isLoading={isLoading}
                loadingText="Memproses..."
                leftIcon={<IconCheck size={16} />}
                onClick={handleApprove}
              >
                {item.status === "waiting_approval" ? "Verifikasi & Tandai Lunas" : "Tandai Lunas Tunai"}
              </ActionButton>
            </div>
          )}

          {item && item.status === "paid" && (
            <StatusBadge tone="success" icon={<IconCheck size={14} />}>
              Pembayaran sudah terverifikasi lunas
            </StatusBadge>
          )}
        </div>
      }
    >
      {item && (
        <>
          <div className="kk-surface-subtle p-3 mb-4">
            <div className="row align-items-center g-3">
              <div className="col-sm-6">
                <div className="d-flex align-items-center gap-2">
                  <span className="avatar avatar-md bg-white text-teal border rounded-circle">
                    <IconUser size={20} />
                  </span>
                  <div>
                    <div className="fw-bold text-dark fs-3">{item.userName}</div>
                    <div className="text-secondary small">{item.userPhone || "Roommate Kos"}</div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6 text-sm-end">
                <div className="text-secondary small">Nominal Porsi Tagihan</div>
                <div className="fs-2 fw-bold text-teal tabular-nums">
                  {formatRupiah(item.splitAmount)}
                </div>
                <div className="mt-1">
                  {item.status === "paid" && (
                    <StatusBadge tone="success" icon={<IconCheck size={13} />}>
                      Lunas ({formatDateIndo(item.paidAt)})
                    </StatusBadge>
                  )}
                  {item.status === "waiting_approval" && (
                    <StatusBadge tone="warning" icon={<IconClock size={13} />}>
                      Menunggu Approval Koordinator
                    </StatusBadge>
                  )}
                  {item.status === "pending" && (
                    <StatusBadge tone="danger" icon={<IconAlertCircle size={13} />}>
                      Belum Bayar
                    </StatusBadge>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div className="fw-semibold text-dark d-flex align-items-center gap-1">
                <IconPhoto size={16} />
                <span>Struk / Bukti Transfer</span>
              </div>
              {item.proofImageUrl && (
                <a
                  href={item.proofImageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-outline-teal d-inline-flex align-items-center gap-1"
                >
                  <IconExternalLink size={14} />
                  <span>Buka Ukuran Penuh</span>
                </a>
              )}
            </div>

            {item.proofImageUrl ? (
              <div className="bg-dark rounded p-2 d-flex justify-content-center align-items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.proofImageUrl}
                  alt="Bukti Transfer Pembayaran"
                  className="img-fluid rounded"
                  style={{ maxHeight: "380px", objectFit: "contain" }}
                />
              </div>
            ) : (
              <EmptyState
                icon={<IconPhoto size={26} />}
                title="Belum Ada Foto Bukti Transfer"
                description="Roommate ini belum mengunggah bukti transfer. Jika pembayaran dilakukan secara tunai, Koordinator tetap dapat menandai lunas di bawah."
              />
            )}
          </div>

          {showRejectInput && (
            <div className="mt-3 p-3 kk-surface border-danger-subtle kk-panel-reveal">
              <FormField id="reject-reason-input" label="Alasan Penolakan Bukti" className="mb-2">
                <input
                  id="reject-reason-input"
                  type="text"
                  className="form-control"
                  placeholder="Contoh: Nominal transfer kurang, foto buram, struk tidak terbaca"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </FormField>
              <div className="d-flex justify-content-end gap-2">
                <ActionButton
                  variant="secondary"
                  size="sm"
                  className="btn-sm"
                  onClick={() => setShowRejectInput(false)}
                >
                  Batal
                </ActionButton>
                <ActionButton
                  variant="danger"
                  size="sm"
                  className="btn-sm"
                  onClick={handleReject}
                  isLoading={isLoading}
                >
                  Konfirmasi Tolak Bukti
                </ActionButton>
              </div>
            </div>
          )}
        </>
      )}
    </ModalShell>
  );
}
