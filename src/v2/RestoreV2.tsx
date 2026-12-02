import { useState } from "react";
import { Link } from "react-router-dom";
import { fragments } from "./fragments";
import { photos } from "./data";
import { useV2Fonts } from "./useV2Fonts";
import "./v2.css";

const base = 82;

export default function RestoreV2() {
  useV2Fonts();
  const yours = fragments.get();
  const [added, setAdded] = useState(0);
  const pct = Math.min(100, base + (yours ? 9 : 0) + added * 3);
  const [split, setSplit] = useState(pct);

  const people = [
    ...(yours ? [{ name: "You", what: yours.kind === "voice" ? `Voice note, 0:${String(yours.seconds).padStart(2, "0")}` : "A written memory", gain: "+9%", img: null as string | null }] : []),
    { name: "Grandma", what: "Voice note about the market", gain: "+6%", img: photos.grandma },
    { name: "[Sibling]", what: "2 photos from the same week", gain: "+4%", img: photos.family },
  ];

  const addFragment = () => {
    const next = Math.min(100, pct + 3);
    setAdded((a) => a + 1);
    setSplit(next);
  };

  return (
    <div className="v2-root v2-restore">
      <header className="v2-bar" style={{ borderBottom: "1px solid var(--v2-line)" }}>
        <Link to="/studio" className="v2-btn v2-btn-quiet">← Back to studio</Link>
        <div className="v2-mono" style={{ fontSize: 12, letterSpacing: 2, color: "var(--v2-accent)" }}>MEMORY RESTORED</div>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 13, color: "#a9abb4" }}>Restoration never invents detail. Only what you and your people add.</div>
      </header>

      <div className="v2-restore-body">
        <main style={{ flex: "999 1 560px", minWidth: 0, display: "flex", flexDirection: "column", gap: 18 }}>
          <h1 style={{ margin: 0, fontFamily: "'Bebas Neue', sans-serif", fontWeight: 400, fontSize: "clamp(44px, 5vw, 64px)", letterSpacing: 1, lineHeight: 1 }}>
            Surulere street is <span style={{ color: "var(--v2-accent)" }}>{pct}%</span> back
          </h1>

          <div className="v2-compare">
            <img src={photos.danfo} alt="The danfo stop, restored to colour" />
            <div className="v2-compare-faded" style={{ clipPath: `inset(0 0 0 ${split}%)` }} aria-hidden="true">
              <img src={photos.danfo} alt="" />
            </div>
            <div className="v2-compare-line" style={{ left: `${split}%` }} aria-hidden="true" />
            <span className="v2-compare-tag" style={{ left: 12 }}>Restored</span>
            <span className="v2-compare-tag" style={{ right: 12 }}>Faded</span>
          </div>
          <label className="v2-muted" style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ whiteSpace: "nowrap" }}>Compare</span>
            <input type="range" min={0} max={100} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-label="Slide to compare the faded and restored scene" style={{ flex: 1, accentColor: "#c084fc", minHeight: 44 }} />
          </label>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ flex: 1, height: 10, borderRadius: 5, background: "#2a2d55" }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Restored">
              <div style={{ height: 10, borderRadius: 5, width: `${pct}%`, background: "linear-gradient(90deg,#7a4fb0,#c084fc)" }} />
            </div>
            <button type="button" className="v2-btn v2-btn-primary" onClick={addFragment} disabled={pct >= 100}>
              {pct >= 100 ? "Fully restored" : "Add a fragment"}
            </button>
          </div>
        </main>

        <aside style={{ flex: "1 1 340px", minWidth: 0, display: "flex", flexDirection: "column", gap: 16 }}>
          <section className="v2-card" aria-label="Your fragment">
            <div className="v2-mono v2-card-eye">YOUR FRAGMENT</div>
            {yours?.kind === "voice" && (
              <>
                <div style={{ fontSize: 15 }}>Your voice note · 0:{String(yours.seconds).padStart(2, "0")}</div>
                <audio controls src={yours.url} style={{ width: "100%", height: 40 }} />
                <div className="v2-muted">Added a new lantern to the street and brought back {9}% of the colour.</div>
              </>
            )}
            {yours?.kind === "text" && (
              <>
                <div style={{ fontSize: 18, lineHeight: 1.45, fontStyle: "italic" }}>“{yours.text}”</div>
                <div className="v2-muted">Added to the scene and brought back 9% of the colour.</div>
              </>
            )}
            {!yours && (
              <>
                <div style={{ fontSize: 15, lineHeight: 1.5 }}>You haven't added anything to this street yet.</div>
                <Link to="/relive" className="v2-btn v2-btn-quiet" style={{ alignSelf: "flex-start" }}>Step inside and record one</Link>
              </>
            )}
          </section>

          <section className="v2-card" aria-label="Who restored this">
            <div className="v2-mono v2-card-eye" style={{ color: "#79d3e4" }}>WHO RESTORED THIS</div>
            {people.map((p) => (
              <div key={p.name} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                {p.img ? (
                  <img src={p.img} alt="" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#c084fc", color: "#14081f", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600 }}>Y</div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15 }}>{p.name}</div>
                  <div className="v2-muted" style={{ fontSize: 13 }}>{p.what}</div>
                </div>
                <div style={{ fontSize: 13, color: "#e2c8ff" }}>{p.gain}</div>
              </div>
            ))}
          </section>

          <Link to="/studio" className="v2-btn v2-btn-quiet">Back to the studio</Link>
        </aside>
      </div>
    </div>
  );
}
