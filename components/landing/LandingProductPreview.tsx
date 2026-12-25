"use client";

import { useState } from "react";
import {
  IconBolt,
  IconCheck,
  IconClock,
  IconCopy,
  IconCreditCard,
  IconReceipt2,
} from "@tabler/icons-react";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

/**
 * Ilustrasi antarmuka alur kerja KasKos pada hero landing page.
 * Interaktif agar pengunjung dapat mencoba salin rekening dan simulasi verifikasi tagihan.
 */
export default function LandingProductPreview() {
  const [copied, setCopied] = useState(false);
  const [memberThreePaid, setMemberThreePaid] = useState(false);

  const handleCopyAccount = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText("1234567890");
      }
    } catch {
      // Tetap tampilkan feedback visual pada simulasi preview jika clipboard dibatasi
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const paidCount = memberThreePaid ? 4 : 3;
  const progressPercent = memberThreePaid ? "100%" : "75%";
  const totalCollected = memberThreePaid ? "Rp 400.000" : "Rp 300.000";

  return (
    <div className="kk-hero-enter">
      <SurfaceCard elevation="elevated" padding="md" className="text-start kk-surface-interactive">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 pb-3 border-bottom">
          <div>
            <div className="text-muted small">Contoh tampilan workspace</div>
            <div className="h4 fw-bold text-dark m-0">Kamar Mawar 03</div>
            <div className="small text-secondary mt-1">
              Kode Invite: <span className="font-monospace fw-bold text-teal">KM392X</span> · 4 Penghuni
            </div>
          </div>
          <StatusBadge tone="success" icon={<IconCheck size={13} />}>
            Kas Terkumpul {totalCollected}
          </StatusBadge>
        </div>

        <div className="row g-3 my-1">
          <div className="col-sm-6">
            <div className="kk-surface-subtle kk-surface-interactive p-3 h-100">
              <div className="d-flex align-items-center gap-2 mb-2">
                <IconBolt size={17} className="text-warning" />
                <span className="fw-semibold text-dark small">Token Listrik PLN</span>
              </div>
              <div className="fs-3 fw-bold text-dark tabular-nums">Rp 100.000</div>
              <div className="small text-secondary mt-1 tabular-nums">
                Split 4 orang: <strong className="text-teal">Rp 25.000</strong> / orang
              </div>
            </div>
          </div>

          <div className="col-sm-6">
            <div className="kk-surface-subtle kk-surface-interactive p-3 h-100">
              <div className="d-flex align-items-center gap-2 mb-2">
                <IconCreditCard size={17} className="text-teal" />
                <span className="fw-semibold text-dark small">Rekening Tujuan Kas</span>
              </div>
              <div className="small text-secondary">BCA · Bendahara Kos</div>
              <div className="d-flex align-items-center justify-content-between gap-2 mt-1">
                <span className="font-monospace fw-bold text-teal tabular-nums">123-456-7890</span>
                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className={`btn btn-sm kk-interactive-chip px-2 py-1 d-inline-flex align-items-center gap-1 ${
                    copied ? "btn-teal text-white" : "btn-outline-secondary"
                  }`}
                  aria-label="Salin contoh nomor rekening"
                >
                  {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
                  <span>{copied ? "Tersalin" : "Salin"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="kk-surface p-3 mt-3">
          <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
            <span className="small fw-semibold text-dark d-inline-flex align-items-center gap-1">
              <IconReceipt2 size={15} className="text-teal" />
              Progres Pelunasan Iuran
            </span>
            <span className="small text-secondary tabular-nums">{paidCount} dari 4 lunas</span>
          </div>

          <div className="progress progress-xs mb-3">
            <div className="progress-bar bg-teal kk-progress-animated" style={{ width: progressPercent }} />
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <StatusBadge tone="success" icon={<IconCheck size={12} />}>
              Anggota 1 · Lunas
            </StatusBadge>
            <StatusBadge tone="success" icon={<IconCheck size={12} />}>
              Anggota 2 · Lunas
            </StatusBadge>
            <button
              type="button"
              onClick={() => setMemberThreePaid((prev) => !prev)}
              className={`kk-badge kk-interactive-chip ${
                memberThreePaid ? "kk-badge-success" : "kk-badge-warning"
              }`}
              title="Klik untuk mencoba simulasi verifikasi pembayaran"
            >
              {memberThreePaid ? <IconCheck size={12} /> : <IconClock size={12} />}
              <span>{memberThreePaid ? "Anggota 3 · Lunas (Klik batal)" : "Anggota 3 · Verifikasi Sekarang"}</span>
            </button>
          </div>
        </div>
      </SurfaceCard>
    </div>
  );
}
