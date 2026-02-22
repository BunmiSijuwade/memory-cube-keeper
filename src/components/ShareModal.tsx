import React, { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { X } from "lucide-react";

interface Contributor {
  name: string;
  photoCount: number;
}

interface ShareModalProps {
  eventId: string;
  eventName: string;
  shareToken: string;
  contributeEnabled: boolean;
  contributors: Contributor[];
  onClose: () => void;
}

function hashColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  const hues = ["#C084FC", "#3DFFC0", "#5BA8FF", "#FF6B9D", "#FCD34D", "#FF7A3D"];
  return hues[Math.abs(h) % hues.length];
}

const ShareModal: React.FC<ShareModalProps> = ({
  eventId,
  eventName,
  shareToken,
  contributeEnabled: initialContribute,
  contributors,
  onClose,
}) => {
  const [contribute, setContribute] = useState(initialContribute);
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/event/${shareToken}`;
  const totalPhotos = contributors.reduce((s, c) => s + c.photoCount, 0);

  const copyUrl = useCallback(() => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [shareUrl]);

  const togglePermission = useCallback(
    async (enabled: boolean) => {
      setContribute(enabled);
      await supabase.from("events").update({ contribute_enabled: enabled }).eq("id", eventId);
    },
    [eventId]
  );

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 300,
        background: "rgba(4,3,12,0.92)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: 480,
          width: "calc(100% - 32px)",
          background: "#09081A",
          border: "1px solid rgba(192,132,252,0.25)",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 0 80px rgba(192,132,252,0.08)",
          position: "relative",
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            width: 28,
            height: 28,
            borderRadius: "50%",
            border: "1px solid var(--mc-border)",
            background: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "color 150ms ease",
            color: "var(--mc-muted)",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "var(--mc-text)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--mc-muted)"; }}
        >
          <X size={14} />
        </button>

        {/* Logo */}
        <p className="font-logo text-center" style={{ fontSize: 16, marginBottom: 8 }}>
          MemoryCube
        </p>

        {/* Event name */}
        <h2
          className="font-heading text-center"
          style={{ fontSize: 32, letterSpacing: 2, color: "var(--mc-text)", marginBottom: 4 }}
        >
          {eventName}
        </h2>

        {/* Sub */}
        <p
          className="text-center"
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 9,
            color: "var(--mc-muted)",
            marginBottom: 24,
          }}
        >
          Share this memory with friends
        </p>

        {/* Share URL row */}
        <div style={{ marginBottom: 20 }}>
          <p
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 7,
              letterSpacing: 4,
              color: "var(--mc-muted)",
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            SHARE LINK
          </p>
          <div
            className="flex items-center"
            style={{
              background: "var(--mc-bg)",
              border: "1px solid rgba(192,132,252,0.2)",
              borderRadius: 8,
              padding: "10px 14px",
              gap: 10,
            }}
          >
            <span
              className="flex-1"
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 11,
                color: "var(--mc-accent)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {shareUrl}
            </span>
            <button
              onClick={copyUrl}
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 8,
                letterSpacing: 2,
                padding: "6px 12px",
                borderRadius: 6,
                cursor: "pointer",
                transition: "all 150ms ease",
                background: copied ? "rgba(61,255,192,0.1)" : "rgba(192,132,252,0.1)",
                color: copied ? "var(--mc-green)" : "var(--mc-accent)",
                border: `1px solid ${copied ? "var(--mc-green)" : "rgba(192,132,252,0.3)"}`,
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              {copied ? "COPIED ✓" : "COPY"}
            </button>
          </div>
        </div>

        {/* Permission toggle */}
        <div style={{ marginBottom: 20 }}>
          <p
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 7,
              letterSpacing: 3,
              color: "var(--mc-muted)",
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            WHO CAN USE THIS LINK
          </p>
          <div className="flex gap-2">
            {/* CONTRIBUTE */}
            <button
              onClick={() => togglePermission(true)}
              className="flex-1 text-left"
              style={{
                padding: "10px 14px",
                borderRadius: 10,
                cursor: "pointer",
                transition: "all 150ms ease",
                background: contribute ? "rgba(192,132,252,0.12)" : "transparent",
                border: `1px solid ${contribute ? "rgba(192,132,252,0.4)" : "var(--mc-border)"}`,
              }}
            >
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 8,
                  fontWeight: 700,
                  letterSpacing: 2,
                  color: contribute ? "var(--mc-accent)" : "var(--mc-muted)",
                  marginBottom: 3,
                }}
              >
                CONTRIBUTE
              </div>
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 7,
                  color: "var(--mc-muted)",
                }}
              >
                Can add photos
              </div>
            </button>

            {/* VIEW ONLY */}
            <button
              onClick={() => togglePermission(false)}
              className="flex-1 text-left"
              style={{
                padding: "10px 14px",
                borderRadius: 10,
                cursor: "pointer",
                transition: "all 150ms ease",
                background: !contribute ? "rgba(91,168,255,0.08)" : "transparent",
                border: `1px solid ${!contribute ? "rgba(91,168,255,0.3)" : "var(--mc-border)"}`,
              }}
            >
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 8,
                  fontWeight: 700,
                  letterSpacing: 2,
                  color: !contribute ? "var(--mc-blue)" : "var(--mc-muted)",
                  marginBottom: 3,
                }}
              >
                VIEW ONLY
              </div>
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 7,
                  color: "var(--mc-muted)",
                }}
              >
                Can explore
              </div>
            </button>
          </div>
        </div>

        {/* Contributor row */}
        {contributors.length > 0 && (
          <div
            className="flex items-center justify-between"
            style={{
              background: "rgba(61,255,192,0.05)",
              border: "1px solid rgba(61,255,192,0.12)",
              borderRadius: 8,
              padding: "10px 14px",
              marginBottom: 16,
            }}
          >
            {/* Stacked avatars */}
            <div className="flex" style={{ marginRight: 10 }}>
              {contributors.slice(0, 5).map((c, i) => {
                const bg = hashColor(c.name);
                const initials = c.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2);
                return (
                  <div
                    key={i}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      background: bg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 7,
                      fontWeight: 700,
                      color: "#07060F",
                      marginLeft: i > 0 ? -6 : 0,
                      border: "2px solid #09081A",
                      position: "relative",
                      zIndex: 5 - i,
                    }}
                  >
                    {initials}
                  </div>
                );
              })}
            </div>
            <span
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 8,
                color: "var(--mc-green)",
                letterSpacing: 1,
              }}
            >
              {contributors.length} CONTRIBUTORS · {totalPhotos} PHOTOS ADDED
            </span>
          </div>
        )}

        {/* Footnote */}
        <p
          className="text-center"
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 8,
            color: "var(--mc-muted)",
          }}
        >
          No account needed to contribute
        </p>
      </div>
    </div>
  );
};

export default ShareModal;
