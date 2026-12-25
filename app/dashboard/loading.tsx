export default function DashboardLoading() {
  return (
    <div className="d-flex flex-column gap-4" aria-busy="true" aria-label="Memuat workspace kas kos">
      {/* Header & Action Bar Skeleton */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
        <div>
          <div className="kaskos-skeleton rounded mb-2" style={{ width: "160px", height: "14px" }} />
          <div className="kaskos-skeleton rounded mb-2" style={{ width: "260px", height: "30px" }} />
          <div className="kaskos-skeleton rounded" style={{ width: "340px", maxWidth: "100%", height: "16px" }} />
        </div>
        <div className="d-flex flex-wrap gap-2">
          <div className="kaskos-skeleton rounded" style={{ width: "150px", height: "40px" }} />
          <div className="kaskos-skeleton rounded" style={{ width: "145px", height: "40px" }} />
        </div>
      </div>

      {/* 3 Ringkasan Metrik Skeleton */}
      <div className="row g-3">
        {[1, 2, 3].map((idx) => (
          <div key={idx} className="col-sm-6 col-lg-4">
            <div className="kk-surface p-4">
              <div className="kaskos-skeleton rounded mb-2" style={{ width: "45%", height: "14px" }} />
              <div className="kaskos-skeleton rounded mb-2" style={{ width: "65%", height: "28px" }} />
              <div className="kaskos-skeleton rounded" style={{ width: "75%", height: "12px" }} />
            </div>
          </div>
        ))}
      </div>

      {/* Tabel Tagihan Skeleton */}
      <div className="kk-surface-elevated p-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
          <div className="kaskos-skeleton rounded" style={{ width: "240px", height: "24px" }} />
          <div className="kaskos-skeleton rounded" style={{ width: "140px", height: "38px" }} />
        </div>
        <div className="d-flex flex-column gap-3">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="kaskos-skeleton rounded" style={{ width: "100%", height: "52px" }} />
          ))}
        </div>
      </div>

      {/* Rekening & Daftar Penghuni Skeleton */}
      <div className="row g-4">
        <div className="col-md-5">
          <div className="kk-surface p-4">
            <div className="kaskos-skeleton rounded mb-3" style={{ width: "180px", height: "20px" }} />
            <div className="kaskos-skeleton rounded" style={{ width: "100%", height: "140px" }} />
          </div>
        </div>
        <div className="col-md-7">
          <div className="kk-surface p-4">
            <div className="kaskos-skeleton rounded mb-3" style={{ width: "170px", height: "20px" }} />
            <div className="d-flex flex-column gap-2">
              {[1, 2, 3].map((r) => (
                <div key={r} className="kaskos-skeleton rounded" style={{ width: "100%", height: "40px" }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
