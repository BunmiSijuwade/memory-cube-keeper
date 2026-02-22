import React, { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCube, ClusterMode } from "@/context/CubeContext";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import { Camera } from "lucide-react";
import NavBar from "@/components/NavBar";

/* ── Cluster mode options ── */
const MODES: { key: ClusterMode; emoji: string; label: string; desc: string }[] = [
  { key: "gps", emoji: "📍", label: "BY LOCATION", desc: "Groups by neighbourhood" },
  { key: "date", emoji: "📅", label: "BY DATE", desc: "Groups by month/year" },
  { key: "manual", emoji: "✋", label: "I'LL DECIDE", desc: "Drag photos yourself" },
];

/* ── Progress steps ── */
const STEPS = [
  "Checking authentication",
  "Uploading photos",
  "Saving cube metadata",
  "Cube ready",
];

const BuildPage: React.FC = () => {
  const navigate = useNavigate();
  const { clusterMode, setClusterMode, photoFiles, thumbnailUrls, addPhotos, removePhoto, clearPhotos } = useCube();

  const [isBuilding, setIsBuilding] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [cubeName, setCubeName] = useState("");
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthed, setIsAuthed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasPhotos = photoFiles.length > 0;
  const MAX_THUMBS = 18;

  /* ── Check auth on load ── */
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthed(!!session?.user);
      setAuthChecked(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthed(!!session?.user);
      setAuthChecked(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    const { error } = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + "/build",
    });
    if (error) console.error("Sign-in error:", error);
  };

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

  /* ── Build: upload photos & save cube ── */
  const startBuild = useCallback(async () => {
    setIsBuilding(true);
    setCurrentStep(0);

    try {
      // Step 0: Check auth
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast.error("Please sign in first");
        setIsBuilding(false);
        setCurrentStep(-1);
        return;
      }
      const userId = session.user.id;
      const cubeId = crypto.randomUUID();

      // Step 1: Upload photos
      setCurrentStep(1);
      const photoUrls: string[] = [];

      for (const file of photoFiles) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const filePath = `${userId}/${cubeId}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("cube-photos")
          .upload(filePath, file, { contentType: file.type || "image/jpeg" });

        if (uploadErr) {
          console.error("Upload error:", uploadErr);
          toast.error(`Failed to upload ${file.name}`);
          continue;
        }

        const { data: urlData } = supabase.storage
          .from("cube-photos")
          .getPublicUrl(filePath);
        if (urlData?.publicUrl) {
          photoUrls.push(urlData.publicUrl);
        }
      }

      if (photoUrls.length === 0) {
        toast.error("No photos were uploaded successfully");
        setIsBuilding(false);
        setCurrentStep(-1);
        return;
      }

      // Step 2: Insert cube row
      setCurrentStep(2);
      const { error: insertErr } = await supabase
        .from("cubes")
        .insert({
          id: cubeId,
          user_id: userId,
          name: cubeName.trim() || "My Cube",
          photos: photoUrls,
        });

      if (insertErr) {
        console.error("Insert error:", insertErr);
        toast.error("Failed to save cube");
        setIsBuilding(false);
        setCurrentStep(-1);
        return;
      }

      // Step 3: Done
      setCurrentStep(3);
      clearPhotos();

      setTimeout(() => {
        navigate(`/cube/${cubeId}`);
      }, 600);
    } catch (err: any) {
      console.error("Build error:", err);
      toast.error("Something went wrong");
      setIsBuilding(false);
      setCurrentStep(-1);
    }
  }, [photoFiles, cubeName, clearPhotos, navigate]);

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
          Uploading {photoFiles.length} photos...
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

  /* ── NOT AUTHED STATE ── */
  if (authChecked && !isAuthed) {
    return (
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4" style={{ background: "var(--mc-bg)" }}>
        <div style={{ maxWidth: 400, width: "100%", textAlign: "center" }}>
          <p className="font-logo mb-6" style={{ fontSize: 18 }}>MemoryCube</p>
          <h1
            className="font-heading mb-4"
            style={{ fontSize: 32, letterSpacing: 3, color: "var(--mc-text)" }}
          >
            Sign In to Build
          </h1>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "var(--mc-muted)", marginBottom: 24 }}>
            Sign in with your Google account to start building your cube.
          </p>
          <button
            onClick={handleGoogleSignIn}
            style={{
              width: "100%",
              padding: "14px 32px",
              borderRadius: 10,
              border: "none",
              background: "#C084FC",
              color: "#140a28",
              fontFamily: "'Space Mono', monospace",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 2,
              cursor: "pointer",
              minHeight: 48,
            }}
          >
            CONTINUE WITH GOOGLE →
          </button>
        </div>
      </div>
    );
  }

  /* ── UPLOAD STATE ── */
  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 pt-20" style={{ background: "var(--mc-bg)" }}>
      <NavBar breadcrumb={[{ label: "HOME", path: "/" }, { label: "MY CUBES", path: "/dashboard" }, { label: "BUILD NEW CUBE" }]} />
      <div style={{ maxWidth: 560, width: "100%" }}>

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

        {/* Cube name input */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Name your cube (optional)"
            value={cubeName}
            onChange={(e) => setCubeName(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid rgba(192,132,252,0.2)",
              background: "rgba(255,255,255,0.03)",
              color: "var(--mc-text)",
              fontFamily: "'Space Mono', monospace",
              fontSize: 12,
              outline: "none",
            }}
          />
        </div>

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
