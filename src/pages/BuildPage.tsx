import React, { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCube, ClusterMode } from "@/context/CubeContext";
import { Camera } from "lucide-react";

/* ── Cluster mode options ── */
const MODES: { key: ClusterMode; emoji: string; label: string; desc: string }[] = [
  { key: "gps", emoji: "📍", label: "BY LOCATION", desc: "Groups by neighbourhood" },
  { key: "date", emoji: "📅", label: "BY DATE", desc: "Groups by month/year" },
  { key: "manual", emoji: "✋", label: "I'LL DECIDE", desc: "Drag photos yourself" },
];

/* ── Progress steps ── */
const STEPS = [
  "Reading photo metadata",
  "Detecting locations",
  "Clustering into faces",
  "Generating artwork for empty cells",
  "Cube ready",
];

const BuildPage: React.FC = () => {
  const navigate = useNavigate();
  const { clusterMode, setClusterMode, photoFiles, thumbnailUrls, addPhotos, removePhoto, clearPhotos, setFaces } = useCube();

  const [isBuilding, setIsBuilding] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasPhotos = photoFiles.length > 0;
  const MAX_THUMBS = 18;

  /* ── File handling ── */
  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return;
      const accepted = Array.from(files).filter((f) =>
        /\.(jpe?g|png|heic|webp)$/i.test(f.name)
      );
      if (accepted.length) addPhotos(accepted);
    },
    [addPhotos]
  );

  /* ── Drop zone handlers ── */
  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  /* ── Build simulation ── */
  const startBuild = useCallback(() => {
    setIsBuilding(true);
    setCurrentStep(0);
  }, []);

  useEffect(() => {
    if (!isBuilding || currentStep < 0) return;
    if (currentStep >= STEPS.length) return;

    const delay = currentStep === STEPS.length - 1 ? 500 : 600 + Math.random() * 200;

    const timer = setTimeout(() => {
      if (currentStep < STEPS.length - 1) {
        setCurrentStep((s) => s + 1);
      } else {
        /* Generate mock faces for the cube page */
        const faceNames = ["Front", "Back", "Left", "Right", "Top", "Bottom"];
        const emojis = ["🌅", "🏔️", "🌊", "🌸", "🌙", "⭐"];
        const colours = ["#C084FC", "#3DFFC0", "#5BA8FF", "#FF6B9D", "#FCD34D", "#FF7A3D"];
        const mockFaces = faceNames.map((name, i) => ({
          id: crypto.randomUUID(),
          name,
          emoji: emojis[i],
          accentColour: colours[i],
          position: i,
          photoUrls: thumbnailUrls.slice(
            Math.floor((i / 6) * thumbnailUrls.length),
            Math.floor(((i + 1) / 6) * thumbnailUrls.length)
          ),
        }));
        setFaces(mockFaces);
        navigate("/cube");
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [isBuilding, currentStep, thumbnailUrls, setFaces, navigate]);

  /* ── BUILDING STATE ── */
  if (isBuilding) {
    const modeLabel = MODES.find((m) => m.key === clusterMode)?.label ?? clusterMode;
    return (
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center" style={{ background: "var(--mc-bg)" }}>
        {/* Animated rings */}
        {[320, 200, 120].map((size, i) => (
          <div
            key={size}
            className="mc-ring absolute rounded-full"
            style={{
              width: size,
              height: size,
              border: `1px solid rgba(192,132,252,${0.08 + i * 0.06})`,
              animationDelay: `${i * 0.4}s`,
            }}
          />
        ))}

        {/* Cube icon */}
        <div
          className="relative z-[2] flex items-center justify-center"
          style={{
            width: 60,
            height: 60,
            borderRadius: 8,
            background: "linear-gradient(135deg,#140a28,#0f3460)",
            border: "1px solid rgba(192,132,252,0.5)",
            boxShadow: "0 0 30px rgba(192,132,252,0.2)",
            fontSize: 28,
          }}
        >
          ⬛
        </div>

        {/* Title */}
        <h2
          className="font-heading mt-5"
          style={{ fontSize: 28, letterSpacing: 4, color: "var(--mc-accent)" }}
        >
          BUILDING YOUR CUBE
        </h2>
        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "var(--mc-muted)", marginTop: 6 }}>
          Clustering {photoFiles.length} photos by {modeLabel}...
        </p>

        {/* Progress steps */}
        <div className="mt-8" style={{ width: 240 }}>
          {STEPS.map((step, i) => {
            let state: "pending" | "active" | "done" = "pending";
            if (i < currentStep) state = "done";
            else if (i === currentStep) state = "active";

            return (
              <div
                key={step}
                className="flex items-center gap-2.5"
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 9,
                  color:
                    state === "done"
                      ? "var(--mc-green)"
                      : state === "active"
                      ? "var(--mc-text)"
                      : "var(--mc-muted)",
                  marginBottom: 10,
                }}
              >
                <span style={{ width: 12, textAlign: "center" }}>
                  {state === "done" ? "✓" : state === "active" ? <span className="mc-step-active">›</span> : "·"}
                </span>
                {step}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* ── UPLOAD STATE ── */
  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4" style={{ background: "var(--mc-bg)" }}>
      <div style={{ maxWidth: 560, width: "100%" }}>
        {/* Logo */}
        <p className="font-logo mb-10 text-center" style={{ fontSize: 18 }}>
          MemoryCube
        </p>

        {/* Eyebrow + headline */}
        <p className="label-text mb-2 text-center" style={{ letterSpacing: 5 }}>
          BUILD YOUR CUBE
        </p>
        <h1
          className="font-heading mb-8 text-center"
          style={{
            fontSize: 52,
            letterSpacing: 3,
            background: "linear-gradient(135deg,#fff 40%,rgba(255,255,255,.38))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Upload Your Photos
        </h1>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer text-center transition-all duration-200"
          style={{
            border: `1.5px dashed ${dragOver ? "rgba(192,132,252,0.6)" : "rgba(192,132,252,0.2)"}`,
            borderRadius: 14,
            background: dragOver ? "rgba(192,132,252,0.05)" : "rgba(192,132,252,0.02)",
            padding: 48,
            boxShadow: dragOver ? "0 0 40px rgba(192,132,252,0.08)" : "none",
          }}
        >
          <div style={{ fontSize: 48, color: "var(--mc-muted)", marginBottom: 16 }}>
            <Camera size={48} style={{ margin: "0 auto", color: "var(--mc-muted)" }} />
          </div>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "var(--mc-text)" }}>
            Drop your photos here
          </p>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "var(--mc-muted)", marginTop: 6 }}>
            or click to browse · JPG, PNG, HEIC
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.heic,.webp"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        {/* Thumbnail strip */}
        {hasPhotos && (
          <>
            <div className="mt-4 flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: "thin" }}>
              {thumbnailUrls.slice(0, MAX_THUMBS).map((url, i) => (
                <div
                  key={i}
                  style={{
                    position: 'relative',
                    width: 80,
                    height: 80,
                    borderRadius: 8,
                    overflow: 'hidden',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                  onMouseEnter={(e) => {
                    const btns = e.currentTarget.querySelectorAll('.delete-btn') as NodeListOf<HTMLElement>;
                    btns.forEach((b) => (b.style.opacity = '1'));
                  }}
                  onMouseLeave={(e) => {
                    const btns = e.currentTarget.querySelectorAll('.delete-btn') as NodeListOf<HTMLElement>;
                    btns.forEach((b) => (b.style.opacity = '0'));
                  }}
                >
                  <img
                    src={url}
                    alt={`Photo ${i + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {/* Dark overlay on hover */}
                  <div
                    className="delete-btn"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'rgba(4,3,12,0.35)',
                      opacity: 0,
                      transition: 'opacity 0.15s ease',
                      pointerEvents: 'none',
                    }}
                  />
                  {/* Delete button */}
                  <button
                    className="delete-btn"
                    onClick={(e) => { e.stopPropagation(); removePhoto(i); }}
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: 'rgba(4,3,12,0.85)',
                      border: '1px solid rgba(255,255,255,0.15)',
                      color: '#E2D8F5',
                      fontSize: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      opacity: 0,
                      transition: 'opacity 0.15s ease',
                      lineHeight: 1,
                      fontFamily: "'Space Mono', monospace",
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
              {photoFiles.length > MAX_THUMBS && (
                <div
                  className="flex items-center justify-center flex-shrink-0"
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 8,
                    background: "var(--mc-surface)",
                    border: "1px solid var(--mc-border)",
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 9,
                    color: "var(--mc-muted)",
                  }}
                >
                  +{photoFiles.length - MAX_THUMBS}
                </div>
              )}
            </div>

            {/* Photo count */}
            <div className="mt-3" style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: 'var(--mc-green)' }}>
              {photoFiles.length} photo{photoFiles.length !== 1 ? 's' : ''} ready
              {photoFiles.length > 0 && (
                <span
                  onClick={() => clearPhotos()}
                  style={{
                    marginLeft: 16,
                    color: 'rgba(226,216,245,0.3)',
                    cursor: 'pointer',
                    fontSize: 10,
                    textDecoration: 'underline',
                  }}
                >
                  clear all
                </span>
              )}
            </div>

            {/* Cluster mode selector */}
            <div className="mt-6">
              <p className="label-text mb-3" style={{ fontSize: 7, letterSpacing: 3 }}>
                HOW SHOULD WE CLUSTER YOUR MEMORIES?
              </p>
              <div className="grid grid-cols-3 gap-3">
                {MODES.map((m) => {
                  const active = clusterMode === m.key;
                  return (
                    <button
                      key={m.key}
                      onClick={() => setClusterMode(m.key)}
                      className="text-left transition-all duration-150"
                      style={{
                        background: active ? "rgba(192,132,252,0.08)" : "rgba(255,255,255,0.03)",
                        border: `1px solid ${active ? "rgba(192,132,252,0.4)" : "rgba(255,255,255,0.06)"}`,
                        borderRadius: 10,
                        padding: 14,
                      }}
                    >
                      <div style={{ fontSize: 20, marginBottom: 6 }}>{m.emoji}</div>
                      <div
                        style={{
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 8,
                          fontWeight: 700,
                          letterSpacing: 2,
                          color: active ? "var(--mc-accent)" : "var(--mc-text)",
                          marginBottom: 4,
                        }}
                      >
                        {m.label}
                      </div>
                      <div
                        style={{
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 8,
                          color: "var(--mc-muted)",
                        }}
                      >
                        {m.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Build button */}
            <button
              onClick={startBuild}
              className="mt-6 w-full mc-btn-primary transition-all duration-200"
              style={{ padding: "14px 32px" }}
              onMouseEnter={(e) => {
                const el = e.currentTarget;
                el.style.background = "#d4a8ff";
                el.style.transform = "translateY(-1px)";
                el.style.boxShadow = "0 8px 24px rgba(192,132,252,0.3)";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget;
                el.style.background = "var(--mc-accent)";
                el.style.transform = "translateY(0)";
                el.style.boxShadow = "none";
              }}
            >
              BUILD MY CUBE →
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default BuildPage;
