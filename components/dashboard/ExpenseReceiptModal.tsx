"use client";

import { useState, useRef, useEffect } from "react";
import { ExpenseWithItems, uploadExpenseReceiptAction } from "@/app/actions/expense";
import { formatRupiah, formatDateIndo } from "@/lib/utils";
import { showToast } from "@/components/ui/ToastNotification";
import { ModalShell } from "@/components/ui/ModalShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionButton } from "@/components/ui/ActionButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormField } from "@/components/ui/FormField";
import {
  IconReceipt2,
  IconUpload,
  IconCheck,
  IconCopy,
  IconPhoto,
  IconExternalLink,
  IconShieldCheck,
  IconBolt,
  IconX,
} from "@tabler/icons-react";

interface ExpenseReceiptModalProps {
  expense: ExpenseWithItems | null;
  isOpen: boolean;
  isAdmin: boolean;
  onClose: () => void;
  onSuccess?: (updatedData: {
    proofImageUrl: string | null;
    receiptNotes: string | null;
    message?: string;
  }) => void;
}

export default function ExpenseReceiptModal({
  expense,
  isOpen,
  isAdmin,
  onClose,
  onSuccess,
}: ExpenseReceiptModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setShowUploadForm(false);
      setPreviewUrl(null);
    }
  }, [isOpen, expense?.id]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast("danger", "Ukuran gambar terlalu besar. Maksimal 5 MB.");
        setPreviewUrl(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  }

  function handleCopyToken(token: string) {
    navigator.clipboard.writeText(token);
    setCopiedToken(true);
    showToast("success", "Nomor token berhasil disalin ke clipboard!");
    setTimeout(() => setCopiedToken(false), 2500);
  }

  async function handleUploadReceipt(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!expense) return;

    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.append("expense_id", expense.id);

    try {
      const res = await uploadExpenseReceiptAction(formData);
      setIsLoading(false);

      if (res && !res.success) {
        showToast("danger", res.error || "Gagal mengunggah bukti struk.");
        return;
      }

      setShowUploadForm(false);
      setPreviewUrl(null);

      const successMsg =
        res?.message || "Bukti struk pembelian berhasil disimpan dan dipublikasikan!";
      showToast("success", successMsg);

      if (onSuccess) {
        onSuccess({
          proofImageUrl: res?.proofImageUrl || previewUrl,
          receiptNotes: formData.get("receipt_notes")?.toString().trim() || null,
          message: successMsg,
        });
      }

      onClose();
    } catch (err: unknown) {
      setIsLoading(false);
      const errMsg =
        err instanceof Error ? err.message : "Terjadi kendala jaringan saat mengunggah.";
      showToast("danger", errMsg);
    }
  }

  return (
    <ModalShell
      isOpen={Boolean(isOpen && expense)}
      onClose={onClose}
      title="Transparansi Struk Pembelian Kas"
      subtitle={expense ? `Bukti realisasi pengeluaran: ${expense.title}` : undefined}
      size="lg"
      isBusy={isLoading}
      headerIcon={<IconShieldCheck size={20} className="text-teal" />}
      footer={
        <div className="d-flex justify-content-between align-items-center w-100">
          <ActionButton
            variant="secondary"
            size="sm"
            className="kk-btn-compact"
            onClick={onClose}
            disabled={isLoading}
          >
            Tutup
          </ActionButton>

          {expense && isAdmin && !showUploadForm && (
            <ActionButton
              variant="outline-primary"
              size="sm"
              className="kk-btn-compact"
              leftIcon={<IconUpload size={15} />}
              onClick={() => setShowUploadForm(true)}
            >
              {expense.proofImageUrl ? "Ganti Foto Struk" : "Unggah Struk Pembelian"}
            </ActionButton>
          )}
        </div>
      }
    >
      {expense && (
        <>
          <div className="kk-surface-subtle p-3 mb-4">
            <div className="row align-items-center g-3">
              <div className="col-sm-6">
                <div className="text-secondary small">Pengeluaran Bersama</div>
                <div className="fs-3 fw-bold text-dark">{expense.title}</div>
                <div className="small text-muted tabular-nums">
                  Jatuh Tempo: {formatDateIndo(expense.dueDate)}
                </div>
              </div>
              <div className="col-sm-6 text-sm-end">
                <div className="text-secondary small">Total Dana Terealisasi</div>
                <div className="fs-2 fw-bold text-teal tabular-nums">
                  {formatRupiah(expense.totalAmount)}
                </div>
                <div className="mt-1">
                  <StatusBadge tone="success" icon={<IconCheck size={13} />}>
                    Dana Kas Terkumpul dari Roommate
                  </StatusBadge>
                </div>
              </div>
            </div>
          </div>

          {expense.receiptNotes && (
            <div className="kk-surface p-3 border-success-subtle mb-4">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                  <div className="fw-bold text-teal d-flex align-items-center gap-1 small">
                    <IconBolt size={16} />
                    <span>Nomor Token / Catatan Struk Koordinator</span>
                  </div>
                  <div className="fs-2 fw-bold text-dark mt-1 font-monospace tabular-nums">
                    {expense.receiptNotes}
                  </div>
                </div>
                <ActionButton
                  variant="primary"
                  size="sm"
                  className="kk-btn-compact"
                  leftIcon={copiedToken ? <IconCheck size={15} /> : <IconCopy size={15} />}
                  onClick={() => handleCopyToken(expense.receiptNotes || "")}
                >
                  {copiedToken ? "Tersalin" : "Salin Kode"}
                </ActionButton>
              </div>
            </div>
          )}

          {expense.proofImageUrl ? (
            <div className="text-center mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="fw-semibold text-dark d-flex align-items-center gap-1">
                  <IconPhoto size={16} />
                  <span>Foto Struk Pembelian / Nota Resmi</span>
                </div>
                <a
                  href={expense.proofImageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-outline-teal d-inline-flex align-items-center gap-1"
                >
                  <IconExternalLink size={14} />
                  <span>Buka Ukuran Asli</span>
                </a>
              </div>

              <div className="bg-dark rounded p-2 d-flex justify-content-center align-items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={expense.proofImageUrl}
                  alt="Bukti Struk Pembelian Kas"
                  className="img-fluid rounded"
                  style={{ maxHeight: "400px", objectFit: "contain" }}
                />
              </div>
              <div className="text-secondary small mt-2">
                Bukti pembelian ini dapat dilihat secara transparan oleh seluruh penghuni kamar kos.
              </div>
            </div>
          ) : (
            !showUploadForm && (
              <EmptyState
                icon={<IconReceipt2 size={28} />}
                title="Belum Ada Struk Pembelian"
                description="Koordinator kos belum mengunggah foto struk/kuitansi pembelian untuk pengeluaran ini."
                action={
                  isAdmin ? (
                    <ActionButton
                      variant="primary"
                      size="sm"
                      className="kk-btn-compact"
                      leftIcon={<IconUpload size={15} />}
                      onClick={() => setShowUploadForm(true)}
                    >
                      Unggah Struk Pembelian Sekarang
                    </ActionButton>
                  ) : undefined
                }
              />
            )
          )}

          {showUploadForm && (
            <form onSubmit={handleUploadReceipt} className="kk-surface p-3 mt-3 kk-panel-reveal">
              <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                <h3 className="h5 fw-bold m-0 text-teal d-flex align-items-center gap-1">
                  <IconUpload size={17} />
                  <span>Form Unggah Struk Pembelian Koordinator</span>
                </h3>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost-secondary"
                  aria-label="Tutup form unggah"
                  onClick={() => {
                    setShowUploadForm(false);
                    setPreviewUrl(null);
                  }}
                >
                  <IconX size={16} />
                </button>
              </div>

              <FormField
                id="receipt-file-input"
                label="Pilih Berkas Foto Struk / Kuitansi Pembelian (Maks. 5 MB)"
                required
              >
                <input
                  id="receipt-file-input"
                  type="file"
                  name="receipt_file"
                  ref={fileInputRef}
                  accept="image/*"
                  required
                  className="form-control"
                  onChange={handleFileChange}
                />
              </FormField>

              {previewUrl && (
                <div className="mb-3 text-center bg-dark p-2 rounded">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Pratinjau Struk"
                    className="img-fluid rounded"
                    style={{ maxHeight: "250px", objectFit: "contain" }}
                  />
                </div>
              )}

              <FormField
                id="receipt-notes-input"
                label="Nomor Token Listrik 20-Digit / Catatan Struk (Opsional)"
                hint="Penghuni kos dapat langsung menyalin kode ini apabila pengeluaran berupa pembelian token listrik."
              >
                <input
                  id="receipt-notes-input"
                  type="text"
                  name="receipt_notes"
                  defaultValue={expense.receiptNotes || ""}
                  className="form-control font-monospace"
                  placeholder="Contoh: 2841-8932-1049-5821-4920"
                />
              </FormField>

              <div className="d-flex justify-content-end gap-2">
                <ActionButton
                  variant="secondary"
                  size="sm"
                  className="btn-sm"
                  onClick={() => {
                    setShowUploadForm(false);
                    setPreviewUrl(null);
                  }}
                  disabled={isLoading}
                >
                  Batal
                </ActionButton>
                <ActionButton
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="btn-sm"
                  isLoading={isLoading}
                  loadingText="Mengunggah..."
                  leftIcon={<IconCheck size={15} />}
                >
                  Simpan &amp; Publikasikan Struk
                </ActionButton>
              </div>
            </form>
          )}
        </>
      )}
    </ModalShell>
  );
}
