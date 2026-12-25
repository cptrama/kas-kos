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
 * Menampilkan contoh pembagian tagihan dan status pelunasan sebagaimana tampilan workspace nyata.
 */
export default function LandingProductPreview() {
  return (
    <SurfaceCard elevation="elevated" padding="md" className="text-start">
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 pb-3 border-bottom">
        <div>
          <div className="text-muted small">Contoh tampilan workspace</div>
          <div className="h4 fw-bold text-dark m-0">Kamar Mawar 03</div>
          <div className="small text-secondary mt-1">
            Kode Invite: <span className="font-monospace fw-bold text-teal">KM392X</span> · 4 Penghuni
          </div>
        </div>
        <StatusBadge tone="success" icon={<IconCheck size={13} />}>
          Kas Terkumpul Rp 300.000
        </StatusBadge>
      </div>

      <div className="row g-3 my-1">
        <div className="col-sm-6">
          <div className="kk-surface-subtle p-3 h-100">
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
          <div className="kk-surface-subtle p-3 h-100">
            <div className="d-flex align-items-center gap-2 mb-2">
              <IconCreditCard size={17} className="text-teal" />
              <span className="fw-semibold text-dark small">Rekening Tujuan Kas</span>
            </div>
            <div className="small text-secondary">BCA · Bendahara Kos</div>
            <div className="d-flex align-items-center justify-content-between gap-2 mt-1">
              <span className="font-monospace fw-bold text-teal tabular-nums">123-456-7890</span>
              <span className="small text-secondary d-inline-flex align-items-center gap-1">
                <IconCopy size={13} />
                Salin
              </span>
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
          <span className="small text-secondary tabular-nums">3 dari 4 lunas</span>
        </div>

        <div className="progress progress-xs mb-3">
          <div className="progress-bar bg-teal" style={{ width: "75%" }} />
        </div>

        <div className="d-flex flex-wrap gap-2">
          <StatusBadge tone="success" icon={<IconCheck size={12} />}>
            Anggota 1 · Lunas
          </StatusBadge>
          <StatusBadge tone="success" icon={<IconCheck size={12} />}>
            Anggota 2 · Lunas
          </StatusBadge>
          <StatusBadge tone="warning" icon={<IconClock size={12} />}>
            Anggota 3 · Menunggu Verifikasi
          </StatusBadge>
        </div>
      </div>
    </SurfaceCard>
  );
}
