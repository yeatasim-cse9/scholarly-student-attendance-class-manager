/* In-shell loading skeleton (sidebar/header stay mounted, no splash flash) */
export default function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="head">
        <div style={{ flex: 1 }}>
          <div className="skel" style={{ width: 190, height: 30 }} />
          <div className="skel" style={{ width: 280, maxWidth: "80%", height: 15, marginTop: 10 }} />
        </div>
      </div>
      <div className="grid">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skelCard">
            <div className="skel" style={{ width: "55%", height: 14 }} />
            <div className="skel" style={{ width: "38%", height: 30, marginTop: 12 }} />
            <div className="skel" style={{ width: "70%", height: 12, marginTop: 12 }} />
          </div>
        ))}
      </div>
      <div className="skelCard" style={{ marginTop: 16 }}>
        <div className="skel" style={{ width: 220, height: 18 }} />
        <div className="skel" style={{ width: "100%", height: 180, marginTop: 16 }} />
      </div>
    </div>
  );
}
