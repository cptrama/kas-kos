"use client";

import { useState, useRef } from "react";
import { uploadPaymentProofAction } from "@/app/actions/expense";
import { formatRupiah } from "@/lib/utils";
import { showToast } from "@/components/ui/ToastNotification";
import { ModalShell } from "@/components/ui/ModalShell";
import { FormField } from "@/components/ui/FormField";
import { ActionButton } from "@/components/ui/ActionButton";
import { IconUpload, IconReceipt2 } from "@tabler/icons-react";

export interface UploadProofModalItem {
  id: string;
  expenseTitle: string;
  splitAmount: number;
}

interface UploadProofModalProps {
  item: UploadProofModalItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function UploadProofModal({
  item,
  isOpen,
  onClose,
  onSuccess,
}: UploadProofModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast("danger", "Ukuran gambar terlalu besar. Maksimal 5 MB.");
        setPreviewUrl(null);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item) return;

    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      showToast("danger", "Silakan pilih foto atau screenshot bukti transfer terlebih dahulu.");
      return;
    }

    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    formData.append("bill_item_id", item.id);

    try {
      const res = await uploadPaymentProofAction(formData);

      if (!res?.success) {
        showToast("danger", res?.error || "Gagal mengunggah bukti pembayaran.");
      } else {
        showToast("success", res.message || "Bukti transfer berhasil dikirim!");
        setPreviewUrl(null);
        onSuccess?.();
        onClose();
      }
    } catch {
      showToast("danger", "Terjadi kendala jaringan saat mengunggah. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <ModalShell
      isOpen={Boolean(isOpen && item)}
      onClose={onClose}
      title="Konfirmasi Pembayaran Kas"
      statusAccent="brand"
      isBusy={isLoading}
      headerIcon={<IconUpload size={20} className="text-teal" />}
      footer={
        <div className="d-flex justify-content-between gap-2 w-100">
          <ActionButton
            variant="secondary"
            size="sm"
            className="kk-btn-compact"
            onClick={onClose}
            disabled={isLoading}
          >
            Batal
          </ActionButton>
          <ActionButton
            type="submit"
            form="form-upload-proof"
            variant="primary"
            size="sm"
            className="kk-btn-compact"
            isLoading={isLoading}
            loadingText="Mengunggah Bukti..."
            leftIcon={<IconUpload size={16} />}
          >
            Kirim Bukti Pembayaran
          </ActionButton>
        </div>
      }
    >
      {item && (
        <form id="form-upload-proof" onSubmit={handleSubmit}>
          <div className="kk-surface-subtle p-3 mb-3">
            <div className="text-secondary small">Tagihan yang Dibayar</div>
            <div className="fs-4 fw-bold text-dark d-flex align-items-center gap-2 mt-1">
              <IconReceipt2 size={18} className="text-teal" />
              <span>{item.expenseTitle}</span>
            </div>
            <div className="text-secondary small mt-2">Nominal Patungan Anda</div>
            <div className="fs-2 fw-bold text-teal tabular-nums mt-1">
              {formatRupiah(item.splitAmount)}
            </div>
          </div>

          <FormField
            id="upload-proof-file"
            label="Foto Bukti Transfer (Screenshot m-Banking / Struk)"
            required
            hint="Mendukung JPG, PNG, atau WEBP dengan ukuran maksimal 5 MB."
          >
            <input
              id="upload-proof-file"
              type="file"
              name="proof_file"
              ref={fileInputRef}
              accept="image/jpeg,image/png,image/webp,image/jpg"
              required
              onChange={handleFileChange}
              className="form-control"
              disabled={isLoading}
            />
          </FormField>

          {previewUrl && (
            <div className="mb-3 text-center kk-surface-subtle p-2">
              <div className="text-muted small mb-1 fw-medium">Pratinjau Struk</div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Pratinjau Bukti Transfer"
                className="img-fluid rounded border"
                style={{ maxHeight: "200px", objectFit: "contain" }}
              />
            </div>
          )}

          <FormField
            id="upload-proof-notes"
            label="Catatan Tambahan (Opsional)"
            hint="Setelah terkirim, status tagihan berubah menjadi Menunggu Verifikasi hingga koordinator menyetujuinya."
            className="mb-0"
          >
            <input
              id="upload-proof-notes"
              type="text"
              name="notes"
              className="form-control"
              placeholder="Contoh: Transfer via BCA a.n. Budi, pukul 19.30"
              disabled={isLoading}
            />
          </FormField>
        </form>
      )}
    </ModalShell>
  );
}
