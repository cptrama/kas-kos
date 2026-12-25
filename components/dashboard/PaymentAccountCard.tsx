"use client";

import { useState } from "react";
import { IconCopy, IconCheck, IconCreditCard, IconBuildingBank, IconWallet } from "@tabler/icons-react";
import { showToast } from "@/components/ui/ToastNotification";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionButton } from "@/components/ui/ActionButton";
import { EmptyState } from "@/components/ui/EmptyState";

interface PaymentAccountCardProps {
  paymentBank?: string | null;
  paymentAccountNumber?: string | null;
  paymentHolderName?: string | null;
  isAdmin?: boolean;
}

export default function PaymentAccountCard({
  paymentBank,
  paymentAccountNumber,
  paymentHolderName,
  isAdmin = false,
}: PaymentAccountCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!paymentAccountNumber) return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(paymentAccountNumber);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = paymentAccountNumber;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }

      setCopied(true);
      showToast("success", `Nomor rekening/HP ${paymentAccountNumber} berhasil disalin ke clipboard!`);

      setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      showToast("danger", "Gagal menyalin otomatis. Silakan salin manual.");
    }
  }

  return (
    <SurfaceCard elevation="flat" padding="md" className="h-100">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <IconCreditCard size={20} className="text-teal" />
          <h2 className="h4 m-0 fw-bold text-dark">Rekening Kas Tujuan</h2>
        </div>
        {paymentBank && <StatusBadge tone="info">{paymentBank}</StatusBadge>}
      </div>

      {paymentBank && paymentAccountNumber ? (
        <div className="kk-surface-subtle p-3">
          <div className="text-muted small">Bank / E-Wallet</div>
          <div className="fs-4 fw-bold text-dark d-flex align-items-center gap-2 mt-1">
            <IconBuildingBank size={17} className="text-secondary" />
            <span>{paymentBank}</span>
          </div>

          <div className="text-muted small mt-3">Nomor Rekening / No. HP</div>
          <div className="fs-2 fw-bold text-teal font-monospace tabular-nums select-all mt-1">
            {paymentAccountNumber}
          </div>

          <div className="text-muted small mt-3">Atas Nama Penerima</div>
          <div className="fw-semibold text-dark mt-1">{paymentHolderName || "Bendahara Kos"}</div>

          <div className="mt-3 pt-3 border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
            <ActionButton
              variant="primary"
              size="sm"
              className="kk-btn-compact"
              onClick={handleCopy}
              leftIcon={copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
            >
              {copied ? "Nomor Tersalin" : "Salin No. Rekening"}
            </ActionButton>
            <span className="text-muted small">Salin untuk tempel di m-banking</span>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={<IconWallet size={24} />}
          title="Rekening Belum Diatur"
          description={
            isAdmin
              ? "Gunakan tombol Atur Rekening Kas di bagian atas untuk menambahkan tujuan transfer."
              : "Hubungi koordinator kos untuk mengisi data rekening atau e-wallet tujuan."
          }
        />
      )}
    </SurfaceCard>
  );
}
