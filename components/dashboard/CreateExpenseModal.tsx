"use client";

import { useState } from "react";
import { createExpenseWithSplitAction } from "@/app/actions/expense";
import { formatRupiah } from "@/lib/utils";
import { showToast } from "@/components/ui/ToastNotification";
import { ModalShell } from "@/components/ui/ModalShell";
import { FormField } from "@/components/ui/FormField";
import { ActionButton } from "@/components/ui/ActionButton";
import { IconReceipt2, IconCheck } from "@tabler/icons-react";

interface CreateExpenseModalProps {
  groupId: string;
  memberCount: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CreateExpenseModal({
  groupId,
  memberCount,
  isOpen,
  onClose,
  onSuccess,
}: CreateExpenseModalProps) {
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);

  const estimatedSplit = memberCount > 0 ? Math.floor(totalAmount / memberCount) : 0;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const res = await createExpenseWithSplitAction(formData);

    setIsLoading(false);
    if (!res?.success) {
      showToast("danger", res?.error || "Gagal membuat tagihan.");
    } else {
      showToast("success", res.message || "Tagihan berhasil dibuat!");
      setTotalAmount(0);
      if (onSuccess) onSuccess();
      onClose();
    }
  }

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Buat Tagihan Kas Bersama"
      subtitle={`Otomatis dibagi rata ke ${memberCount} anggota aktif kos`}
      size="lg"
      isBusy={isLoading}
      headerIcon={<IconReceipt2 size={20} className="text-teal" />}
      footer={
        <div className="d-flex justify-content-end gap-2 w-100">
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
            form="form-create-expense"
            variant="primary"
            size="sm"
            className="kk-btn-compact"
            isLoading={isLoading}
            loadingText="Menyimpan..."
            leftIcon={<IconCheck size={16} />}
          >
            Buat Tagihan &amp; Bagi Rata
          </ActionButton>
        </div>
      }
    >
      <form id="form-create-expense" onSubmit={handleSubmit}>
        <input type="hidden" name="group_id" value={groupId} />

        <div className="row g-3">
          <div className="col-12">
            <FormField id="expense-title" label="Judul Tagihan / Pengeluaran" required className="mb-0">
              <input
                id="expense-title"
                type="text"
                name="title"
                required
                className="form-control"
                placeholder="Contoh: Token Listrik PLN 100rb, Iuran WiFi IndiHome"
              />
            </FormField>
          </div>

          <div className="col-md-6">
            <FormField id="expense-category" label="Kategori" required className="mb-0">
              <select
                id="expense-category"
                name="category"
                className="form-select"
                defaultValue="listrik"
                required
              >
                <option value="listrik">Listrik / Token PLN</option>
                <option value="wifi">WiFi &amp; Internet</option>
                <option value="air_galon">Air Minum Galon</option>
                <option value="gas_lpg">Gas LPG / Dapur</option>
                <option value="kebersihan">Iuran Kebersihan &amp; Sampah</option>
                <option value="konsumsi">Beras &amp; Kebutuhan Bersama</option>
                <option value="lainnya">Pengeluaran Lainnya</option>
              </select>
            </FormField>
          </div>

          <div className="col-md-6">
            <FormField id="expense-due-date" label="Tanggal Jatuh Tempo (Opsional)" className="mb-0">
              <input id="expense-due-date" type="date" name="due_date" className="form-control" />
            </FormField>
          </div>

          <div className="col-12">
            <FormField id="expense-total-amount" label="Total Nominal Tagihan (Rp)" required className="mb-0">
              <div className="input-group">
                <span className="input-group-text fw-semibold">Rp</span>
                <input
                  id="expense-total-amount"
                  type="number"
                  name="total_amount"
                  required
                  min="1000"
                  step="500"
                  className="form-control form-control-lg fw-bold text-dark tabular-nums"
                  placeholder="Contoh: 150000"
                  onChange={(e) => setTotalAmount(parseFloat(e.target.value) || 0)}
                />
              </div>
            </FormField>
          </div>

          {totalAmount > 0 && memberCount > 0 && (
            <div className="col-12">
              <div className="kk-surface-subtle p-3 border-success-subtle">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <div>
                    <div className="text-teal fw-bold">Kalkulasi Auto-Split</div>
                    <div className="small text-secondary">
                      Dibagi rata untuk <strong>{memberCount} penghuni</strong> aktif
                    </div>
                  </div>
                  <div className="text-end">
                    <span className="text-muted small">Porsi per orang</span>
                    <div className="fs-2 fw-bold text-teal tabular-nums">
                      {formatRupiah(estimatedSplit)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="col-12">
            <FormField id="expense-description" label="Keterangan Tambahan (Opsional)" className="mb-0">
              <textarea
                id="expense-description"
                name="description"
                rows={2}
                className="form-control"
                placeholder="Contoh: Dibeli tanggal 20, struk pembelian disimpan di kulkas."
              />
            </FormField>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}
