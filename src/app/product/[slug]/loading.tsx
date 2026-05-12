export default function ProductDetailLoading() {
  return (
    <div className="container section">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start" }}>
        {/* Image skeleton */}
        <div>
          <div className="skeleton" style={{ width: "100%", aspectRatio: "1", borderRadius: 24 }} />
          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
            {[1,2,3,4].map((i) => (
              <div key={i} className="skeleton" style={{ width: 80, height: 80, borderRadius: 12, flexShrink: 0 }} />
            ))}
          </div>
        </div>
        {/* Info skeleton */}
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {[1,2,3].map((i) => <div key={i} className="skeleton" style={{ width: 70, height: 24, borderRadius: 20 }} />)}
          </div>
          <div className="skeleton" style={{ width: "90%", height: 48, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: "70%", height: 48, marginBottom: 20 }} />
          <div className="skeleton" style={{ width: "100%", height: 80, marginBottom: 24, borderRadius: 16 }} />
          <div className="skeleton" style={{ width: "100%", height: 80, marginBottom: 24 }} />
          <div className="skeleton" style={{ width: "100%", height: 80, marginBottom: 24 }} />
          <div style={{ display: "flex", gap: 12 }}>
            <div className="skeleton" style={{ flex: 1, height: 52, borderRadius: 12 }} />
            <div className="skeleton" style={{ flex: 1, height: 52, borderRadius: 12 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
