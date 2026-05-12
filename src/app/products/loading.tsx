export default function ProductsLoading() {
  return (
    <div className="container section">
      {/* Header skeleton */}
      <div style={{ marginBottom: 40 }}>
        <div className="skeleton" style={{ width: 60, height: 40, marginBottom: 12 }} />
        <div className="skeleton" style={{ width: 320, height: 48, marginBottom: 8 }} />
        <div className="skeleton" style={{ width: 240, height: 20 }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 32 }}>
        {/* Filter sidebar skeleton */}
        <div className="card" style={{ padding: 20 }}>
          <div className="skeleton" style={{ width: "100%", height: 24, marginBottom: 20 }} />
          {[1,2,3,4].map((i) => (
            <div key={i} style={{ marginBottom: 20 }}>
              <div className="skeleton" style={{ width: "60%", height: 16, marginBottom: 12 }} />
              {[1,2,3].map((j) => (
                <div key={j} className="skeleton" style={{ width: "100%", height: 36, marginBottom: 8, borderRadius: 8 }} />
              ))}
            </div>
          ))}
        </div>

        {/* Products grid skeleton */}
        <div>
          <div className="skeleton" style={{ width: "100%", height: 48, marginBottom: 24, borderRadius: 12 }} />
          <div className="products-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card" style={{ padding: 0, overflow: "hidden" }}>
                <div className="skeleton" style={{ width: "100%", aspectRatio: "4/3" }} />
                <div style={{ padding: "14px 16px 16px" }}>
                  <div className="skeleton" style={{ width: "40%", height: 12, marginBottom: 8 }} />
                  <div className="skeleton" style={{ width: "90%", height: 16, marginBottom: 6 }} />
                  <div className="skeleton" style={{ width: "70%", height: 16, marginBottom: 12 }} />
                  <div className="skeleton" style={{ width: "50%", height: 24 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
