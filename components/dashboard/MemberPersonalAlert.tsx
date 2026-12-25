"use client";

import { useState } from "react";
import { formatRupiah, formatDateIndo } from "@/lib/utils";
import UploadProofModal, { UploadProofModalItem } from "@/components/dashboard/UploadProofModal";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionButton } from "@/components/ui/ActionButton";
import {
  IconAlertTriangle,
  IconCheck,
  IconClock,
  IconInfoCircle,
  IconUpload,
} from "@tabler/icons-react";

export interface PersonalBillSummary {
  billItemId: string;
  expenseId: string;
  expenseTitle: string;
  category: string;
  splitAmount: number;
  status: "pending" | "waiting_approval" | "paid";
  dueDate?: string | null;
}

interface MemberPersonalAlertProps {
  userName: string;
  bills: PersonalBillSummary[];
}

export default function MemberPersonalAlert({
  userName,
  bills,
}: MemberPersonalAlertProps) {
  const [selectedUploadItem, setSelectedUploadItem] = useState<UploadProofModalItem | null>(null);

  const pendingBills = bills.filter((b) => b.status === "pending");
  const waitingBills = bills.filter((b) => b.status === "waiting_approval");
  const paidBills = bills.filter((b) => b.status === "paid");

  const totalPendingAmount = pendingBills.reduce((acc, b) => acc + b.splitAmount, 0);
  const totalWaitingAmount = waitingBills.reduce((acc, b) => acc + b.splitAmount, 0);

  return (
    <>
      <UploadProofModal
        item={selectedUploadItem}
        isOpen={Boolean(selectedUploadItem)}
        onClose={() => setSelectedUploadItem(null)}
      />

      {/* 1. Tagihan tertunggak -> Prioritas tinggi (Elevated + Aksen Merah) */}
      {pendingBills.length > 0 && (
        <SurfaceCard elevation="elevated" accentTop="danger" padding="md">
          <div className="d-flex flex-column gap-3">
            <div className="d-flex align-items-start justify-content-between flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2">
                <IconAlertTriangle size={20} className="text-danger flex-shrink-0" />
                <h2 className="h4 fw-bold text-danger m-0">Tagihan Kas Belum Lunas</h2>
              </div>
              <StatusBadge tone="danger">
                {pendingBills.length} Tagihan Tertunggak
              </StatusBadge>
            </div>

            <p className="m-0 text-dark">
              Halo <strong>{userName}</strong>, total kewajiban iuran Anda yang belum dibayar sebesar{" "}
              <strong className="text-danger tabular-nums">{formatRupiah(totalPendingAmount)}</strong>.
              Lakukan transfer ke rekening kas tujuan di bawah, lalu unggah bukti bayar pada rincian berikut:
            </p>

            <div className="d-flex flex-column gap-2 pt-2 border-top">
              {pendingBills.map((b) => (
                <div
                  key={b.billItemId}
                  className="kk-surface-subtle p-3 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="fw-bold text-dark">{b.expenseTitle}</div>
                    <div className="small text-secondary mt-1">
                      Porsi Anda:{" "}
                      <span className="text-danger fw-bold tabular-nums">
                        {formatRupiah(b.splitAmount)}
                      </span>
                      {b.dueDate && (
                        <span className="ms-2">· Jatuh tempo {formatDateIndo(b.dueDate)}</span>
                      )}
                    </div>
                  </div>
                  <ActionButton
                    variant="primary"
                    size="sm"
                    className="kk-btn-compact flex-shrink-0"
                    leftIcon={<IconUpload size={15} />}
                    onClick={() =>
                      setSelectedUploadItem({
                        id: b.billItemId,
                        expenseTitle: b.expenseTitle,
                        splitAmount: b.splitAmount,
                      })
                    }
                  >
                    Upload Bukti Bayar
                  </ActionButton>
                </div>
              ))}
            </div>
          </div>
        </SurfaceCard>
      )}

      {/* 2. Menunggu verifikasi koordinator */}
      {waitingBills.length > 0 && (
        <SurfaceCard elevation="flat" accentTop="warning" padding="md">
          <div className="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-2">
            <div className="d-flex align-items-center gap-2">
              <IconClock size={20} className="text-warning flex-shrink-0" />
              <h2 className="h4 fw-bold text-dark m-0">Menunggu Verifikasi Koordinator</h2>
            </div>
            <StatusBadge tone="warning">{waitingBills.length} Menunggu Approval</StatusBadge>
          </div>
          <p className="m-0 text-secondary small">
            Bukti transfer Anda sebesar{" "}
            <strong className="text-dark tabular-nums">{formatRupiah(totalWaitingAmount)}</strong> untuk{" "}
            {waitingBills.map((b) => b.expenseTitle).join(", ")} telah dikirim dan menunggu persetujuan koordinator kos.
          </p>
        </SurfaceCard>
      )}

      {/* 3. Semua lunas (Tenang, non-dekoratif) */}
      {pendingBills.length === 0 && waitingBills.length === 0 && paidBills.length > 0 && (
        <SurfaceCard elevation="subtle" padding="sm">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div className="d-flex align-items-center gap-2">
              <IconCheck size={18} className="text-teal flex-shrink-0" />
              <span className="small text-dark">
                Seluruh <strong>{paidBills.length}</strong> kewajiban patungan Anda telah berstatus lunas.
              </span>
            </div>
            <StatusBadge tone="success" icon={<IconCheck size={13} />}>
              Semua Lunas
            </StatusBadge>
          </div>
        </SurfaceCard>
      )}

      {/* 4. Belum ada tagihan sama sekali */}
      {bills.length === 0 && (
        <SurfaceCard elevation="subtle" padding="sm">
          <div className="d-flex align-items-center gap-2 text-secondary small">
            <IconInfoCircle size={18} className="flex-shrink-0" />
            <span>Saat ini belum ada pengeluaran bersama yang dibagikan untuk kamar kos Anda.</span>
          </div>
        </SurfaceCard>
      )}
    </>
  );
}
