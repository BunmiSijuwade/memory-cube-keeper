import React, { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface ContributorRow {
  id: string; // contributor user id
  name: string;
  photoCount: number;
}

interface Props {
  eventId: string;
  contributors: ContributorRow[];
  onRemoved: () => void;
  onClose: () => void;
}

function hashColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  const hues = ["#C084FC", "#3DFFC0", "#5BA8FF", "#FF6B9D", "#FCD34D", "#FF7A3D"];
  return hues[Math.abs(h) % hues.length];
}

const ContributorsPanel: React.FC<Props> = ({ eventId, contributors, onRemoved, onClose }) => {
  const [removing, setRemoving] = useState<string | null>(null);

  const handleRemove = async (contributorId: string) => {
    setRemoving(contributorId);
    // Delete photos
    await supabase
      .from("photos")
      .delete()
      .eq("event_id", eventId)
      .eq("contributor_id", contributorId);
    // Delete access
    await supabase
      .from("event_access")
      .delete()
      .eq("event_id", eventId)
      .eq("user_id", contributorId);
    setRemoving(null);
    onRemoved();
  };

  return (
    <div
      className="mc-panel fixed top-0 right-0 bottom-0 overflow-y-auto"
      style={{
        width: 240,
        zIndex: 150,
        borderLeft: "1px solid var(--mc-border)",
        padding: 16,
      }}
    >
      {/* Close */}
      <button
        onClick={onClose}
        style={{
          position: "absolute",
          top: 12,
          right: 12,
          background: "none",
          border: "none",
          color: "var(--mc-muted)",
          cursor: "pointer",
          fontFamily: "'Space Mono', monospace",
          fontSize: 14,
        }}
      >
        ✕
      </button>

      <p
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: 8,
          letterSpacing: 4,
          color: "var(--mc-accent)",
          textTransform: "uppercase",
          marginBottom: 4,
        }}
      >
        CONTRIBUTORS
      </p>
      <p
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: 8,
          color: "var(--mc-muted)",
          marginBottom: 16,
        }}
      >
        {contributors.length} total
      </p>

      {contributors.map((c) => {
        const bg = hashColor(c.name);
        const initials = c.name
          .split(" ")
          .map((w) => w[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
        return (
          <div
            key={c.id}
            className="flex items-center gap-2 mb-3"
          >
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: bg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Space Mono', monospace",
                fontSize: 8,
                fontWeight: 700,
                color: "#07060F",
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div className="flex-1" style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 8,
                  color: "var(--mc-text)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {c.name}
              </div>
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 7,
                  color: "var(--mc-muted)",
                }}
              >
                {c.photoCount} photos
              </div>
            </div>
            <button
              onClick={() => handleRemove(c.id)}
              disabled={removing === c.id}
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 7,
                letterSpacing: 1,
                color: "var(--mc-rose)",
                background: "none",
                border: "1px solid rgba(255,107,157,0.2)",
                borderRadius: 6,
                padding: "3px 8px",
                cursor: "pointer",
                opacity: removing === c.id ? 0.4 : 1,
              }}
            >
              REMOVE
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ContributorsPanel;
