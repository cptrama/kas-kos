"use client";

import { useState } from "react";
import {
  createGroupAction,
  joinGroupByCodeAction,
  updateGroupPaymentInfoAction,
} from "@/app/actions/group";
import {
  IconPlus,
  IconDoorEnter,
  IconSettings,
  IconCopy,
  IconCheck,
  IconBuildingCommunity,
} from "@tabler/icons-react";
import { showToast } from "@/components/ui/ToastNotification";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { ActionButton } from "@/components/ui/ActionButton";
import { ModalShell } from "@/components/ui/ModalShell";
import { FormField } from "@/components/ui/FormField";

interface GroupModalsProps {
  activeGroup?: {
    id: string;
    group_name: string;
    invite_code: string;
    payment_bank?: string;
    payment_account_number?: string;
    payment_holder_name?: string;
  } | null;
  isAdmin?: boolean;
}

export default function GroupModals({ activeGroup, isAdmin }: GroupModalsProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  function copyInviteCode() {
    if (!activeGroup?.invite_code) return;
    navigator.clipboard.writeText(activeGroup.invite_code);
    setIsCopied(true);
    showToast("success", "Kode invite berhasil disalin ke clipboard!");
    setTimeout(() => setIsCopied(false), 2000);
  }

  async function handleCreateGroup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await createGroupAction(formData);
    setIsLoading(false);
    if (!res.success) {
      showToast("danger", res.error || "Gagal membuat grup.");
    } else {
      setShowCreate(false);
      showToast("success", "Grup kos baru berhasil dibuat!");
    }
  }

  async function handleJoinGroup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await joinGroupByCodeAction(formData);
    setIsLoading(false);
    if (!res.success) {
      showToast("danger", res.error || "Gagal bergabung ke grup.");
    } else {
      setShowJoin(false);
      showToast("success", res.message || "Berhasil bergabung ke grup!");
    }
  }

  async function handleUpdateSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await updateGroupPaymentInfoAction(formData);
    setIsLoading(false);
    if (!res.success) {
      showToast("danger", res.error || "Gagal memperbarui rekening.");
    } else {
      setShowSettings(false);
      showToast("success", "Rekening kas berhasil diperbarui!");
    }
  }

  return (
    <>
      {/* Action Controls & Invite Strip */}
      <div className="d-flex flex-column gap-3">
        <div className="d-flex gap-2 flex-wrap">
          <ActionButton
            variant="primary"
            size="sm"
            className="kk-btn-compact"
            leftIcon={<IconPlus size={16} />}
            onClick={() => setShowCreate(true)}
          >
            Buat Grup Kos Baru
          </ActionButton>
          <ActionButton
            variant="secondary"
            size="sm"
            className="kk-btn-compact"
            leftIcon={<IconDoorEnter size={16} />}
            onClick={() => setShowJoin(true)}
          >
            Gabung dengan Kode
          </ActionButton>
          {activeGroup && isAdmin && (
            <ActionButton
              variant="outline-primary"
              size="sm"
              className="kk-btn-compact"
              leftIcon={<IconSettings size={16} />}
              onClick={() => setShowSettings(true)}
            >
              Atur Rekening Kas
            </ActionButton>
          )}
        </div>

        {activeGroup && (
          <SurfaceCard elevation="flat" padding="sm">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
              <div className="d-flex align-items-center gap-2 min-w-0">
                <IconBuildingCommunity size={19} className="text-teal flex-shrink-0" />
                <div className="small text-secondary">
                  Bagikan kode 6 digit di samping kepada penghuni baru agar bergabung ke{" "}
                  <strong className="text-dark">{activeGroup.group_name}</strong>.
                </div>
              </div>

              <div className="kk-surface-subtle px-3 py-2 d-inline-flex align-items-center justify-content-between gap-3 flex-shrink-0">
                <div className="d-flex align-items-center gap-2">
                  <span className="text-muted small">Kode Invite</span>
                  <span className="fs-3 fw-bold text-teal font-monospace tabular-nums">
                    {activeGroup.invite_code}
                  </span>
                </div>
                <ActionButton
                  variant="outline-primary"
                  size="sm"
                  className="btn-sm"
                  leftIcon={isCopied ? <IconCheck size={15} /> : <IconCopy size={15} />}
                  onClick={copyInviteCode}
                >
                  {isCopied ? "Tersalin" : "Salin"}
                </ActionButton>
              </div>
            </div>
          </SurfaceCard>
        )}
      </div>

      {/* Modal: Buat Grup Kos */}
      <ModalShell
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Buat Grup Kamar Kos Baru"
        isBusy={isLoading}
        footer={
          <div className="d-flex justify-content-end gap-2 w-100">
            <ActionButton
              variant="secondary"
              size="sm"
              className="kk-btn-compact"
              onClick={() => setShowCreate(false)}
              disabled={isLoading}
            >
              Batal
            </ActionButton>
            <ActionButton
              type="submit"
              form="form-create-group"
              variant="primary"
              size="sm"
              className="kk-btn-compact"
              isLoading={isLoading}
              loadingText="Menyimpan..."
            >
              Buat Grup Sekarang
            </ActionButton>
          </div>
        }
      >
        <form id="form-create-group" onSubmit={handleCreateGroup}>
          <FormField id="create-group-name" label="Nama Grup Kos / Kontrakan" required>
            <input
              id="create-group-name"
              type="text"
              name="group_name"
              required
              className="form-control"
              placeholder="Contoh: Kontrakan Mawar No. 4"
            />
          </FormField>

          <FormField id="create-group-desc" label="Deskripsi / Alamat Singkat">
            <input
              id="create-group-desc"
              type="text"
              name="description"
              className="form-control"
              placeholder="Contoh: Jl. Sukabumi No. 12"
            />
          </FormField>

          <div className="border-top pt-3 mt-3">
            <div className="fw-semibold text-dark small mb-2">
              Informasi Rekening Pembayaran (Opsional)
            </div>

            <FormField id="create-payment-bank" label="Nama Bank / E-Wallet" className="mb-2">
              <input
                id="create-payment-bank"
                type="text"
                name="payment_bank"
                className="form-control"
                placeholder="Contoh: BCA / DANA / GoPay"
              />
            </FormField>

            <FormField id="create-payment-number" label="Nomor Rekening / No. HP" className="mb-2">
              <input
                id="create-payment-number"
                type="text"
                name="payment_account_number"
                className="form-control font-monospace"
                placeholder="Contoh: 1234567890"
              />
            </FormField>

            <FormField id="create-payment-holder" label="Atas Nama Pemilik Rekening" className="mb-0">
              <input
                id="create-payment-holder"
                type="text"
                name="payment_holder_name"
                className="form-control"
                placeholder="Contoh: Budi (Bendahara)"
              />
            </FormField>
          </div>
        </form>
      </ModalShell>

      {/* Modal: Gabung Grup via Kode */}
      <ModalShell
        isOpen={showJoin}
        onClose={() => setShowJoin(false)}
        title="Gabung ke Grup Kos"
        isBusy={isLoading}
        footer={
          <div className="d-flex justify-content-end gap-2 w-100">
            <ActionButton
              variant="secondary"
              size="sm"
              className="kk-btn-compact"
              onClick={() => setShowJoin(false)}
              disabled={isLoading}
            >
              Batal
            </ActionButton>
            <ActionButton
              type="submit"
              form="form-join-group"
              variant="primary"
              size="sm"
              className="kk-btn-compact"
              isLoading={isLoading}
              loadingText="Memproses..."
            >
              Gabung ke Grup
            </ActionButton>
          </div>
        }
      >
        <form id="form-join-group" onSubmit={handleJoinGroup}>
          <FormField
            id="join-invite-code"
            label="Kode Undangan 6-Karakter"
            required
            hint="Minta 6 digit kode unik dari koordinator atau teman kos Anda."
            className="mb-0"
          >
            <input
              id="join-invite-code"
              type="text"
              name="invite_code"
              required
              maxLength={6}
              className="form-control text-center fs-2 fw-bold text-uppercase font-monospace tabular-nums"
              placeholder="ABC123"
            />
          </FormField>
        </form>
      </ModalShell>

      {/* Modal: Atur Rekening Kas */}
      <ModalShell
        isOpen={Boolean(showSettings && activeGroup)}
        onClose={() => setShowSettings(false)}
        title="Pengaturan Rekening Tujuan Transfer"
        isBusy={isLoading}
        footer={
          <div className="d-flex justify-content-end gap-2 w-100">
            <ActionButton
              variant="secondary"
              size="sm"
              className="kk-btn-compact"
              onClick={() => setShowSettings(false)}
              disabled={isLoading}
            >
              Batal
            </ActionButton>
            <ActionButton
              type="submit"
              form="form-settings-group"
              variant="primary"
              size="sm"
              className="kk-btn-compact"
              isLoading={isLoading}
              loadingText="Menyimpan..."
            >
              Simpan Perubahan
            </ActionButton>
          </div>
        }
      >
        {activeGroup && (
          <form id="form-settings-group" onSubmit={handleUpdateSettings}>
            <input type="hidden" name="group_id" value={activeGroup.id} />
            <p className="text-secondary small mb-3">
              Informasi ini tampil di dashboard seluruh anggota saat mentransfer iuran kas.
            </p>

            <FormField id="settings-payment-bank" label="Nama Bank / E-Wallet" required>
              <input
                id="settings-payment-bank"
                type="text"
                name="payment_bank"
                required
                defaultValue={activeGroup.payment_bank || ""}
                className="form-control"
                placeholder="BCA / Mandiri / BRI / DANA / GoPay"
              />
            </FormField>

            <FormField id="settings-payment-number" label="Nomor Rekening / No. HP E-Wallet" required>
              <input
                id="settings-payment-number"
                type="text"
                name="payment_account_number"
                required
                defaultValue={activeGroup.payment_account_number || ""}
                className="form-control font-monospace"
                placeholder="Contoh: 5220304911 atau 08123456789"
              />
            </FormField>

            <FormField
              id="settings-payment-holder"
              label="Nama Pemilik Rekening"
              required
              className="mb-0"
            >
              <input
                id="settings-payment-holder"
                type="text"
                name="payment_holder_name"
                required
                defaultValue={activeGroup.payment_holder_name || ""}
                className="form-control"
                placeholder="Contoh: Budi Santoso (Bendahara)"
              />
            </FormField>
          </form>
        )}
      </ModalShell>
    </>
  );
}
