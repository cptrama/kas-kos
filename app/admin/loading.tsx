export default function AdminLoading() {
  return (
    <div className="d-flex flex-column gap-4" aria-busy="true" aria-label="Memuat data panel Super Admin">
      {/* Breadcrumb & Header Skeleton */}
      <div>
        <div className="kaskos-skeleton rounded mb-2" style={{ width: "220px", height: "14px" }} />
        <div className="kaskos-skeleton rounded" style={{ width: "320px", maxWidth: "100%", height: "28px" }} />
      </div>

      {/* 4 KPI Cards Skeleton */}
      <div className="row g-3">
        {[1, 2, 3, 4].map((idx) => (
          <div key={idx} className="col-6 col-lg-3">
            <div className="kk-surface p-3">
              <div className="kaskos-skeleton rounded mb-2" style={{ width: "55%", height: "14px" }} />
              <div className="kaskos-skeleton rounded mb-2" style={{ width: "70%", height: "28px" }} />
              <div className="kaskos-skeleton rounded" style={{ width: "45%", height: "12px" }} />
            </div>
          </div>
        ))}
      </div>

      {/* Table Card Skeleton */}
      <div className="kk-surface-elevated p-4">
        <div className="d-flex justify-content-between flex-wrap gap-2 mb-4">
          <div className="kaskos-skeleton rounded" style={{ width: "240px", height: "36px" }} />
          <div className="d-flex gap-2">
            <div className="kaskos-skeleton rounded" style={{ width: "140px", height: "36px" }} />
            <div className="kaskos-skeleton rounded" style={{ width: "140px", height: "36px" }} />
          </div>
        </div>
        <div className="d-flex flex-column gap-3">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="kaskos-skeleton rounded" style={{ width: "100%", height: "44px" }} />
          ))}
        </div>
      </div>
    </div>
  );
}
