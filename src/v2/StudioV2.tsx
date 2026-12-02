import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PhotoCube from "./PhotoCube";
import StoryPlayer from "./StoryPlayer";
import { chapters, copilotPrompts, lanes, photos } from "./data";
import "./v2.css";
import { useV2Fonts } from "./useV2Fonts";

const readouts = [
  { k: "YEAR", v: "1987" },
  { k: "DATE", v: "14 Dec · 17:40" },
  { k: "PLACE", v: "Surulere" },
  { k: "SKY", v: "Harmattan · 31°" },
];

export default function StudioV2() {
  useV2Fonts();
  const [ask, setAsk] = useState("");
  const [storyOpen, setStoryOpen] = useState(false);
  const openStory = () => setStoryOpen(true);
  const wave = useMemo(
    () =>
      Array.from({ length: 80 }, (_, i) => {
        const h = 18 + Math.abs(Math.sin(i * 0.7) * 30 + Math.sin(i * 0.23) * 22);
        return { h: Math.min(44, h * 0.8), played: i < 34 };
      }),
    [],
  );

  return (
    <div className="v2-root v2-studio">
      <header className="v2-bar">
        <Link to="/" className="v2-logo" style={{ display: "inline-flex", alignItems: "center", gap: 10, minHeight: 44, fontWeight: 700, letterSpacing: 5, fontSize: 14, textDecoration: "none" }}>
          <span className="v2-logo-mark" aria-hidden="true" />
          MEMORYCUBE
        </Link>
        <div style={{ fontSize: 16, fontWeight: 500 }}>Lagos, childhood</div>
        <div style={{ flex: 1, textAlign: "center", color: "#8e9099", fontSize: 12 }}>Saved · 3 people contributing</div>
        <button type="button" className="v2-btn v2-btn-quiet" aria-pressed="true" style={{ borderColor: "var(--v2-accent)", color: "var(--v2-accent)", background: "#241a33" }}>Copilot</button>
        <button type="button" className="v2-btn v2-btn-quiet">Share</button>
        <button type="button" className="v2-btn v2-btn-quiet">Export film</button>
      </header>

      <div className="v2-bar" style={{ minHeight: 68 }}>
        <button type="button" aria-label="Play the Christmas in Lagos story" onClick={openStory} className="v2-btn v2-btn-primary" style={{ width: 48, height: 48, padding: 0, borderRadius: 999 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor" /></svg>
        </button>
        <button type="button" className="v2-btn v2-btn-quiet">Loop 1986–88</button>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {readouts.map((r) => (
            <div key={r.k} className="v2-readout">
              <div className="v2-readout-k">{r.k}</div>
              <div className="v2-readout-v">{r.v}</div>
            </div>
          ))}
        </div>
        <div className="v2-readout" style={{ marginLeft: "auto", flexDirection: "row", alignItems: "center", gap: 12 }}>
          <div className="v2-readout-k">RESTORED</div>
          <div style={{ width: 160, height: 6, borderRadius: 3, background: "#2c2e34" }} role="progressbar" aria-valuenow={82} aria-valuemin={0} aria-valuemax={100} aria-label="Restored">
            <div style={{ width: "82%", height: 6, borderRadius: 3, background: "var(--v2-accent)" }} />
          </div>
          <div className="v2-mono" style={{ fontSize: 14 }}>82%</div>
        </div>
      </div>

      <div className="v2-studio-body">
        <div className="v2-studio-main">
          <div className="v2-timeline-scroll">
            <div className="v2-timeline">
              <div className="v2-layers">
                <div style={{ height: 44, display: "flex", alignItems: "center", padding: "0 14px", fontSize: 10, letterSpacing: 2, color: "#8e9099", borderBottom: "1px solid var(--v2-line)" }}>LAYERS</div>
                {lanes.map((l) => (
                  <div key={l.n} className="v2-layer" style={{ borderLeft: `3px solid ${l.c}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontWeight: 500 }}>{l.n}</span>
                      <span style={{ fontSize: 11, color: "#8e9099" }}>{l.count}</span>
                    </div>
                    <div style={{ height: 3, borderRadius: 2, background: "#2c2e34" }}>
                      <div style={{ height: 3, borderRadius: 2, width: l.pct, background: l.c }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="v2-tracks">
                <div className="v2-ruler">
                  {chapters.map((c) => (
                    <div key={c.n} style={{ width: c.w, borderRight: "1px solid var(--v2-line)", padding: "6px 10px", display: "flex", flexDirection: "column", gap: 4 }}>
                      <div className="v2-mono" style={{ fontSize: 11, letterSpacing: 2, color: c.c }}>● {c.n}</div>
                      <div className="v2-mono" style={{ fontSize: 10, color: "#8e9099" }}>{c.y}</div>
                    </div>
                  ))}
                </div>
                {lanes.map((l) => (
                  <div key={l.n} className="v2-track">
                    {l.clips.map((k) => {
                      const style = { left: k.x, width: k.w, background: l.bg, border: `1px solid ${l.c}`, opacity: k.o };
                      const inner = (
                        <>
                          {k.imgs?.map((im, i) => (
                            <img key={i} src={im.src} alt="" loading="lazy" className={im.round ? "round" : undefined} />
                          ))}
                          <span style={{ padding: "0 4px", overflow: "hidden", textOverflow: "ellipsis" }}>{k.t}</span>
                        </>
                      );
                      return k.story ? (
                        <button key={k.t + k.x} type="button" className="v2-clip v2-clip-btn" style={style} onClick={openStory} aria-label={`Play story: ${k.t}`}>
                          {inner}
                        </button>
                      ) : (
                        <div key={k.t + k.x} className="v2-clip" style={style}>{inner}</div>
                      );
                    })}
                  </div>
                ))}
                <div className="v2-playhead" aria-hidden="true" />
              </div>
            </div>
          </div>

          <section className="v2-moment" aria-label="Selected moment">
            <div className="v2-preview">
              <img src={photos.danfo} alt="Yellow danfo buses on a busy Lagos road" />
              <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.45) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,0) 65%,rgba(0,0,0,.6) 100%)" }} />
              <div className="v2-mono" style={{ position: "absolute", left: 10, top: 10, padding: "4px 8px", borderRadius: 6, background: "rgba(20,21,24,.8)", fontSize: 11, color: "var(--v2-accent)" }}>● PREVIEW</div>
              <div className="v2-mono" style={{ position: "absolute", right: 10, top: 10, padding: "4px 8px", borderRadius: 6, background: "rgba(20,21,24,.8)", fontSize: 11, color: "#f2f0ea" }}>17:40:12</div>
            </div>
            <div className="v2-mini-cube">
              <PhotoCube size={132} compact showControls={false} />
            </div>
            <div style={{ flex: "1 1 280px", minWidth: 0, display: "flex", flexDirection: "column", gap: 10 }}>
              <div className="v2-mono" style={{ fontSize: 12, color: "#a2a4ac" }}>MOMENT · SURULERE · 14 DEC 1987 · VOICE NOTE 0:42</div>
              <div style={{ fontSize: 19, fontWeight: 600 }}>The danfo stop, the week before Christmas</div>
              <div style={{ height: 44, display: "flex", alignItems: "center", gap: 2 }} aria-hidden="true">
                {wave.map((b, i) => (
                  <div key={i} style={{ flex: 1, height: b.h, borderRadius: 2, background: b.played ? "var(--v2-accent)" : "#3a3c44" }} />
                ))}
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.5, color: "#b9bbc2" }}>
                “We always got off one stop early so we could buy puff-puff from the woman by the kiosk.” <span style={{ color: "#a2a4ac" }}>· Grandma</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <Link to="/relive" className="v2-btn v2-btn-primary">Step inside</Link>
                <button type="button" className="v2-btn v2-btn-quiet" onClick={openStory}>Play “Christmas in Lagos”</button>
                <Link to="/restore" className="v2-btn v2-btn-quiet">See what's restored</Link>
              </div>
            </div>
          </section>
        </div>

        <aside className="v2-copilot" aria-label="Copilot">
          <div style={{ flex: 1, padding: "24px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, textAlign: "center", fontSize: 18, fontWeight: 600 }}>Relive by asking</h2>
            <p style={{ margin: 0, textAlign: "center", fontSize: 13, lineHeight: 1.55, color: "#a2a4ac" }}>
              Say what you want to relive and it builds the scene, the soundtrack and the walk.
            </p>
            <button type="button" className="v2-prompt" onClick={openStory} style={{ borderColor: "var(--v2-accent)", color: "#f2eaff" }}>
              ▶ Play “Christmas in Lagos”: the family, the food, the music
            </button>
            {copilotPrompts.map((p) => (
              <button key={p} type="button" className="v2-prompt" onClick={() => setAsk(p)}>{p}</button>
            ))}
          </div>
          <form style={{ padding: 14, borderTop: "1px solid var(--v2-line)" }} onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="v2-ask" className="sr-only">Describe a memory</label>
            <textarea id="v2-ask" rows={2} className="v2-ask" placeholder="Describe a memory…" value={ask} onChange={(e) => setAsk(e.target.value)} />
          </form>
        </aside>
      </div>
      {storyOpen && <StoryPlayer onClose={() => setStoryOpen(false)} />}
    </div>
  );
}
