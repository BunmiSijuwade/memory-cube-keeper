import React, { useEffect, useCallback } from "react";

export interface LightboxPhoto {
  url: string;
  contributorName: string | null;
  isOwner: boolean;
  takenAt: string | null;
  faceName: string;
}

interface Props {
  photos: LightboxPhoto[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, "0");
  const ampm = h >= 12 ? "pm" : "am";
  const h12 = h % 12 || 12;
  return `${months[d.getMonth()]} ${d.getDate()} ${d.getFullYear()} · ${h12}:${m}${ampm}`;
}

const Lightbox: React.FC<Props> = ({ photos, index, onClose, onNavigate }) => {
  const photo = photos[index];

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && index > 0) onNavigate(index - 1);
      if (e.key === "ArrowRight" && index < photos.length - 1) onNavigate(index + 1);
    },
    [index, photos.length, onClose, onNavigate],
  );

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  if (!photo) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 400,
        background: "rgba(0,0,0,0.92)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Close */}
      <button
        onClick={onClose}
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          width: 32,
          height: 32,
          borderRadius: "50%",
          border: "1px solid rgba(255,255,255,0.15)",
          background: "none",
          color: "rgba(255,255,255,0.5)",
          cursor: "pointer",
          fontSize: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        ✕
      </button>

      {/* Photo */}
      <img
        src={photo.url}
        alt=""
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "72vw",
          maxHeight: "68vh",
          borderRadius: 10,
          objectFit: "contain",
        }}
      />

      {/* Attribution */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col items-center"
        style={{ marginTop: 16 }}
      >
        <span
          className="font-logo"
          style={{
            fontSize: 14,
            color: photo.isOwner ? "var(--mc-accent)" : "var(--mc-green)",
          }}
        >
          {photo.contributorName || "Unknown"}
        </span>
        {photo.takenAt && (
          <span
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 8,
              color: "var(--mc-muted)",
              marginTop: 4,
            }}
          >
            {formatDate(photo.takenAt)}
          </span>
        )}
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 8,
            color: "var(--mc-muted)",
            marginTop: 2,
          }}
        >
          Added to {photo.faceName}
        </span>
      </div>

      {/* Arrows */}
      {index > 0 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(index - 1);
          }}
          style={{
            position: "absolute",
            left: 20,
            top: "50%",
            transform: "translateY(-50%)",
            width: 40,
            height: 40,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.15)",
            background: "none",
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
            fontSize: 18,
          }}
        >
          ‹
        </button>
      )}
      {index < photos.length - 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(index + 1);
          }}
          style={{
            position: "absolute",
            right: 20,
            top: "50%",
            transform: "translateY(-50%)",
            width: 40,
            height: 40,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.15)",
            background: "none",
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
            fontSize: 18,
          }}
        >
          ›
        </button>
      )}
    </div>
  );
};

export default Lightbox;
