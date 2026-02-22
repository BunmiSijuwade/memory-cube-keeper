import React, { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

/* ── Types ── */
interface FaceRow {
  id: string;
  name: string;
  emoji: string | null;
  accent_colour: string | null;
  position: number | null;
}

interface Props {
  eventId: string;
  eventName: string;
}

/* ── Helpers ── */
async function parseExif(file: File) {
  try {
    const exifr = await import("exifr");
    const data = await exifr.default.parse(file, ["GPSLatitude", "GPSLongitude", "DateTimeOriginal"]);
    return {
      lat: data?.latitude ?? data?.GPSLatitude ?? null,
      lon: data?.longitude ?? data?.GPSLongitude ?? null,
      takenAt: data?.DateTimeOriginal ? new Date(data.DateTimeOriginal).toISOString() : null,
    };
  } catch {
    return { lat: null, lon: null, takenAt: null };
  }
}

async function convertHeic(file: File): Promise<File> {
  const heic2any = (await import("heic2any")).default;
  const blob = (await heic2any({ blob: file, toType: "image/jpeg", quality: 0.88 })) as Blob;
  return new File([blob], file.name.replace(/\.heic$/i, ".jpg"), { type: "image/jpeg" });
}

function resizeImage(file: File, maxEdge = 1600, quality = 0.88): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (Math.max(width, height) > maxEdge) {
        const scale = maxEdge / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("resize failed"))), "image/jpeg", quality);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/* ── Component ── */
const ContributorUpload: React.FC<Props> = ({ eventId, eventName }) => {
  const [open, setOpen] = useState(false);
  const [faces, setFaces] = useState<FaceRow[]>([]);
  const [selectedFace, setSelectedFace] = useState<string>("");
  const [files, setFiles] = useState<File[]>([]);
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [showSuccess, setShowSuccess] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  /* Fetch faces */
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("faces")
        .select("*")
        .eq("event_id", eventId)
        .order("position", { ascending: true });
      if (data && data.length) {
        setFaces(data as FaceRow[]);
        setSelectedFace(data[0].id);
      }
    })();
  }, [eventId]);

  /* Clean up thumbnails */
  useEffect(() => () => thumbs.forEach(URL.revokeObjectURL), [thumbs]);

  /* ── Add files ── */
  const addFiles = useCallback(async (incoming: File[]) => {
    const accepted: File[] = [];
    for (let f of incoming) {
      if (/\.heic$/i.test(f.name)) {
        try { f = await convertHeic(f); } catch { continue; }
      }
      if (/^image\/(jpeg|png|heic)$/.test(f.type) || /\.(jpg|jpeg|png)$/i.test(f.name)) {
        accepted.push(f);
      }
    }
    if (!accepted.length) return;
    setFiles((p) => [...p, ...accepted]);
    setThumbs((p) => [...p, ...accepted.map((f) => URL.createObjectURL(f))]);
  }, []);

  /* ── Drop handlers ── */
  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      addFiles(Array.from(e.dataTransfer.files));
    },
    [addFiles],
  );

  /* ── Upload ── */
  const handleUpload = useCallback(async () => {
    if (!files.length || !selectedFace || uploading) return;
    setUploading(true);
    setProgress({ done: 0, total: files.length });

    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;
    const contributorName = localStorage.getItem("mc_contributor_name") ?? "Anonymous";

    for (let i = 0; i < files.length; i++) {
      try {
        const file = files[i];
        const exif = await parseExif(file);
        const blob = await resizeImage(file);
        const path = `${eventId}/${selectedFace}/${crypto.randomUUID()}.jpg`;

        await supabase.storage.from("event-photos").upload(path, blob, { contentType: "image/jpeg" });

        await supabase.from("photos").insert({
          event_id: eventId,
          face_id: selectedFace,
          contributor_id: userId ?? null,
          contributor_name: contributorName,
          storage_path: path,
          lat: exif.lat,
          lon: exif.lon,
          taken_at: exif.takenAt,
        });
      } catch (err) {
        console.error("Upload error", err);
      }
      setProgress({ done: i + 1, total: files.length });
    }

    setUploading(false);
    setFiles([]);
    setThumbs([]);
    setOpen(false);

    /* Success toast */
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  }, [files, selectedFace, uploading, eventId]);

  const activeFace = faces.find((f) => f.id === selectedFace);

  return (
    <>
      {/* ── Floating trigger ── */}
      <button
        onClick={() => setOpen(true)}
        style={{
          position: "fixed",
          bottom: 28,
          right: 28,
          zIndex: 200,
          background: "var(--mc-accent)",
          color: "#07060F",
          fontFamily: "'Space Mono', monospace",
          fontSize: 9,
          letterSpacing: 2,
          fontWeight: 700,
          borderRadius: 24,
          padding: "12px 24px",
          border: "none",
          cursor: "pointer",
          textTransform: "uppercase",
        }}
      >
        ADD PHOTOS +
      </button>

      {/* ── Overlay ── */}
      {open && (
        <div
          onClick={() => !uploading && setOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 299,
            background: "rgba(4,3,12,0.7)",
          }}
        />
      )}

      {/* ── Bottom Sheet ── */}
      <div
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 300,
          background: "var(--mc-surface)",
          borderTop: "1px solid rgba(192,132,252,0.25)",
          borderRadius: "20px 20px 0 0",
          maxHeight: "85vh",
          overflowY: "auto",
          padding: "0 28px 32px",
          transform: open ? "translateY(0)" : "translateY(100%)",
          transition: "transform 0.35s cubic-bezier(0.34,1.56,0.64,1)",
        }}
      >
        {/* Handle */}
        <div className="flex justify-center" style={{ paddingTop: 12, paddingBottom: 20 }}>
          <div
            style={{
              width: 40,
              height: 4,
              background: "rgba(255,255,255,0.15)",
              borderRadius: 2,
            }}
          />
        </div>

        {/* Eyebrow */}
        <p
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 8,
            letterSpacing: 4,
            color: "var(--mc-accent)",
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          ADD TO THIS MEMORY
        </p>

        {/* Title */}
        <h2
          className="font-heading"
          style={{ fontSize: 28, color: "var(--mc-text)", marginBottom: 20 }}
        >
          {eventName}
        </h2>

        {/* ── Face selector ── */}
        {faces.length > 0 && (
          <div className="flex flex-wrap gap-2" style={{ marginBottom: 20 }}>
            {faces.map((face) => {
              const active = face.id === selectedFace;
              const colour = face.accent_colour || "var(--mc-accent)";
              return (
                <button
                  key={face.id}
                  onClick={() => setSelectedFace(face.id)}
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 8,
                    padding: "6px 14px",
                    borderRadius: 20,
                    border: `1px solid ${active ? colour : "var(--mc-border)"}`,
                    background: active ? `${colour}1a` : "transparent",
                    color: active ? colour : "var(--mc-muted)",
                    cursor: "pointer",
                    transition: "all 150ms ease",
                  }}
                >
                  {face.emoji ? `${face.emoji} ` : ""}
                  {face.name}
                </button>
              );
            })}
          </div>
        )}

        {/* ── Drop zone ── */}
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          style={{
            border: `1.5px dashed ${dragging ? "rgba(192,132,252,0.6)" : "rgba(192,132,252,0.25)"}`,
            borderRadius: 12,
            background: dragging ? "rgba(192,132,252,0.07)" : "rgba(192,132,252,0.03)",
            padding: 28,
            textAlign: "center",
            cursor: "pointer",
            transition: "all 150ms ease",
            marginBottom: 16,
          }}
        >
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "var(--mc-muted)" }}>
            Drop photos here or tap to browse
          </p>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 8, color: "var(--mc-muted)", marginTop: 4 }}>
            JPEG · PNG · HEIC
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/heic,.heic"
            multiple
            style={{ display: "none" }}
            onChange={(e) => {
              if (e.target.files) addFiles(Array.from(e.target.files));
              e.target.value = "";
            }}
          />
        </div>

        {/* ── Thumbnails ── */}
        {thumbs.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 72px)",
              gap: 8,
              marginBottom: 20,
            }}
          >
            {thumbs.map((src, i) => (
              <div
                key={i}
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 6,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                {!uploading && (
                  <button
                    onClick={() => {
                      setFiles((p) => p.filter((_, idx) => idx !== i));
                      setThumbs((p) => p.filter((_, idx) => idx !== i));
                    }}
                    style={{
                      position: "absolute",
                      top: 2,
                      right: 2,
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      background: "rgba(0,0,0,0.7)",
                      color: "var(--mc-text)",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 9,
                      lineHeight: "16px",
                      textAlign: "center",
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── Progress bar ── */}
        {uploading && (
          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                height: 3,
                background: "rgba(192,132,252,0.15)",
                borderRadius: 2,
                overflow: "hidden",
                marginBottom: 6,
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${(progress.done / progress.total) * 100}%`,
                  background: "var(--mc-accent)",
                  borderRadius: 2,
                  transition: "width 200ms ease",
                }}
              />
            </div>
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "var(--mc-muted)" }}>
              Uploading {progress.done} of {progress.total}...
            </p>
          </div>
        )}

        {/* ── Submit button ── */}
        <button
          onClick={handleUpload}
          disabled={!files.length || uploading}
          className="w-full mc-btn-primary"
          style={{
            padding: 14,
            opacity: !files.length || uploading ? 0.4 : 1,
            transition: "all 200ms ease",
          }}
        >
          {uploading
            ? "UPLOADING..."
            : `ADD ${files.length} PHOTO${files.length !== 1 ? "S" : ""} TO ${activeFace?.name?.toUpperCase() ?? "FACE"} →`}
        </button>
      </div>

      {/* ── Success toast ── */}
      {showSuccess && (
        <div
          style={{
            position: "fixed",
            top: 24,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 400,
            background: "var(--mc-surface)",
            border: "1px solid var(--mc-green)",
            borderRadius: 8,
            padding: "10px 20px",
            fontFamily: "'Space Mono', monospace",
            fontSize: 10,
            color: "var(--mc-green)",
          }}
        >
          ✓ {progress.done} photos added
        </div>
      )}
    </>
  );
};

export default ContributorUpload;
