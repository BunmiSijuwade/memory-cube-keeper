import { useEffect, useRef, useState, type PointerEvent } from "react";
import { cubeFaces } from "./data";

const FACE_TRANSFORMS = [
  (h: number) => `translateZ(${h}px)`,
  (h: number) => `rotateY(90deg) translateZ(${h}px)`,
  (h: number) => `rotateY(180deg) translateZ(${h}px)`,
  (h: number) => `rotateY(-90deg) translateZ(${h}px)`,
  (h: number) => `rotateX(90deg) translateZ(${h}px)`,
  (h: number) => `rotateX(-90deg) translateZ(${h}px)`,
];
const CROPS = ["0% 0%", "100% 0%", "50% 100%", "0% 100%", "100% 50%", "50% 0%", "0% 50%", "100% 100%"];

type Props = { size?: number; compact?: boolean; showControls?: boolean };

/** The v0.1-style photo cube: 3x3 photo grid per face, glowing lavender centre tile.
 *  Spins on its own, drags with momentum, and has a pause control. */
export default function PhotoCube({ size = 300, compact = false, showControls = true }: Props) {
  const spinRef = useRef<HTMLDivElement>(null);
  const state = useRef({ rx: -20, ry: -30, vx: 0, vy: 0, auto: 0.35, drag: null as null | { x: number; y: number } });
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const s = state.current;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) s.auto = 0.12;
    let raf = 0;
    const tick = () => {
      if (!s.drag) {
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.rx += s.vx;
        s.ry += s.vy + (pausedRef.current ? 0 : s.auto);
        if (Math.abs(s.vx) < 0.05) s.rx += (-20 - s.rx) * 0.02;
      }
      if (spinRef.current) spinRef.current.style.transform = `rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    state.current.drag = { x: e.clientX, y: e.clientY };
    state.current.vx = state.current.vy = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = state.current;
    if (!s.drag) return;
    s.vy = (e.clientX - s.drag.x) * 0.4;
    s.vx = -(e.clientY - s.drag.y) * 0.4;
    s.ry += s.vy;
    s.rx += s.vx;
    s.drag = { x: e.clientX, y: e.clientY };
  };
  const onUp = () => {
    state.current.drag = null;
  };

  const half = size / 2;
  const pad = compact ? 4 : 8;
  const gap = compact ? 3 : 6;

  return (
    <div className="v2-cube-wrap" style={{ gap: Math.round(size * 0.42) }}>
      <div
        className="v2-cube-stage"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        role="img"
        aria-label="A rotating cube whose faces are grids of photos from Surulere, Tokyo, Brooklyn and family"
        style={{ width: size, height: size, perspective: size * 4 }}
      >
        <div ref={spinRef} className="v2-cube" style={{ width: size, height: size }}>
          {cubeFaces.map((face, f) => {
            let k = 0;
            return (
              <div key={face.name} className="v2-face" style={{ transform: FACE_TRANSFORMS[f](half), padding: pad, gap }}>
                {Array.from({ length: 9 }, (_, i) => {
                  if (i === 4) {
                    return (
                      <div key={i} className="v2-face-centre">
                        <div className="v2-face-name" style={{ fontSize: (compact ? 11 : 24) * (face.name.length > 7 ? 0.78 : 1), whiteSpace: "nowrap" }}>{face.name}</div>
                        {!compact && <div className="v2-face-count">{face.count}</div>}
                      </div>
                    );
                  }
                  const src = face.imgs[k % face.imgs.length];
                  const crop = CROPS[k % CROPS.length];
                  k++;
                  return <img key={i} src={src} alt="" loading="lazy" draggable={false} style={{ objectPosition: crop }} />;
                })}
              </div>
            );
          })}
          {[0, size].flatMap((x) =>
            [0, size].flatMap((y) =>
              [half, -half].map((z) => (
                <span key={`${x}-${y}-${z}`} className="v2-dot" style={{ left: x, top: y, transform: `translateZ(${z}px)` }} />
              )),
            ),
          )}
        </div>
      </div>
      {showControls && (
        <div className="v2-cube-controls">
          <button type="button" className="v2-btn v2-btn-quiet" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? "Play spin" : "Pause spin"}
          </button>
          <span className="v2-muted">Drag the cube to spin it</span>
        </div>
      )}
    </div>
  );
}
