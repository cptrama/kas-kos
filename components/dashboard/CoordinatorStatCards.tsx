import { GroupFinancialStats } from "@/app/actions/expense";
import { formatRupiah } from "@/lib/utils";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { IconWallet, IconClock, IconUsers } from "@tabler/icons-react";

interface CoordinatorStatCardsProps {
  stats: GroupFinancialStats;
}

/**
 * Ringkasan keuangan grup dengan hirarki bobot yang jelas:
 * nominal kas & tunggakan ditekankan dengan tabular-nums, sedangkan jumlah anggota bersifat pendukung.
 */
export default function CoordinatorStatCards({ stats }: CoordinatorStatCardsProps) {
  const hasPending = stats.totalPending > 0;

  return (
    <section aria-label="Ringkasan Keuangan Kamar Kos">
      <div className="row g-3">
        {/* Metrik 1: Kas Terkumpul */}
        <div className="col-sm-6 col-lg-5">
          <SurfaceCard elevation="flat" padding="md" className="h-100">
            <div className="d-flex align-items-center justify-content-between text-secondary small fw-medium">
              <span>Total Kas Terkumpul</span>
              <IconWallet size={18} className="text-teal" />
            </div>
            <div className="fs-1 fw-bold text-dark mt-2 tabular-nums">
              {formatRupiah(stats.totalCollected)}
            </div>
            <div className="text-secondary small mt-1">
              Akumulasi iuran berstatus lunas pada grup ini
            </div>
          </SurfaceCard>
        </div>

        {/* Metrik 2: Sisa Tunggakan (Diberi elevasi saat ada tunggakan aktif) */}
        <div className="col-sm-6 col-lg-4">
          <SurfaceCard
            elevation={hasPending ? "elevated" : "flat"}
            accentTop={hasPending ? "warning" : undefined}
            padding="md"
            className="h-100"
          >
            <div className="d-flex align-items-center justify-content-between text-secondary small fw-medium">
              <span>Sisa Tunggakan</span>
              <IconClock size={18} className={hasPending ? "text-warning" : "text-secondary"} />
            </div>
            <div
              className={`fs-1 fw-bold mt-2 tabular-nums ${
                hasPending ? "text-warning" : "text-dark"
              }`}
            >
              {formatRupiah(stats.totalPending)}
            </div>
            <div className="text-secondary small mt-1">
              {hasPending
                ? "Belum dibayar atau menunggu verifikasi"
                : "Seluruh tagihan grup saat ini sudah lunas"}
            </div>
          </SurfaceCard>
        </div>

        {/* Metrik 3: Anggota Aktif (Pendukung, lebih ringkas) */}
        <div className="col-12 col-lg-3">
          <SurfaceCard elevation="subtle" padding="md" className="h-100">
            <div className="d-flex align-items-center justify-content-between text-secondary small fw-medium">
              <span>Penghuni Terdaftar</span>
              <IconUsers size={18} className="text-secondary" />
            </div>
            <div className="fs-2 fw-bold text-dark mt-2 tabular-nums">
              {stats.activeMembersCount}{" "}
              <span className="fs-4 fw-normal text-secondary">Orang</span>
            </div>
            <div className="text-secondary small mt-1">
              Pembagi otomatis tagihan baru
            </div>
          </SurfaceCard>
        </div>
      </div>
    </section>
  );
}
