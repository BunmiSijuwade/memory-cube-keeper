import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import ContributorUpload from "@/components/ContributorUpload";

type EventRow = {
  id: string;
  name: string;
  share_token: string | null;
  contribute_enabled: boolean | null;
};

const EventPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<EventRow | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  /* ── Load event by token ── */
  useEffect(() => {
    if (!token) { setNotFound(true); setLoading(false); return; }

    (async () => {
      // 1. Look up event
      const { data: ev } = await supabase
        .from("events")
        .select("*")
        .eq("share_token", token)
        .maybeSingle();

      if (!ev) { setNotFound(true); setLoading(false); return; }
      setEvent(ev as EventRow);

      // 2. If contribute_enabled = false → view-only cube (stay on page for now as placeholder)
      if (!ev.contribute_enabled) { setLoading(false); return; }

      // 3. Check if user already has access
      const { data: session } = await supabase.auth.getSession();
      if (session?.session?.user) {
        const { data: access } = await supabase
          .from("event_access")
          .select("id")
          .eq("event_id", ev.id)
          .eq("user_id", session.session.user.id)
          .maybeSingle();

        if (access) {
          setHasAccess(true);
          setLoading(false);
          return;
        }
      }

      setLoading(false);
    })();
  }, [token]);

  /* ── Submit handler ── */
  const handleSubmit = useCallback(async () => {
    if (!name.trim() || !event || submitting) return;
    setSubmitting(true);

    try {
      // 1. Sign in anonymously
      let userId: string;
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session?.user) {
        userId = sessionData.session.user.id;
      } else {
        const { data: anonData, error: anonErr } = await supabase.auth.signInAnonymously();
        if (anonErr || !anonData.user) { setSubmitting(false); return; }
        userId = anonData.user.id;
      }

      // 2. Insert event_access
      await supabase.from("event_access").insert({
        event_id: event.id,
        user_id: userId,
        role: "contributor",
        granted_via_token: token,
      });

      // 3. Store name locally
      localStorage.setItem("mc_contributor_name", name.trim());

      // 4. Navigate (stay on same URL, page will detect access and show cube)
      navigate(`/event/${token}`);
      window.location.reload();
    } catch {
      setSubmitting(false);
    }
  }, [name, event, token, submitting, navigate]);

  /* ── Loading ── */
  if (loading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{ background: "var(--mc-bg)" }}
      >
        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "var(--mc-muted)" }}>
          Loading...
        </p>
      </div>
    );
  }

  /* ── Not found ── */
  if (notFound) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{ background: "var(--mc-bg)" }}
      >
        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "var(--mc-muted)" }}>
          This link has expired
        </p>
      </div>
    );
  }

  /* ── View-only mode (contribute disabled) ── */
  if (event && !event.contribute_enabled) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center"
        style={{ background: "var(--mc-bg)" }}
      >
        <p className="font-logo" style={{ fontSize: 18, marginBottom: 16 }}>MemoryCube</p>
        <h2 className="font-heading" style={{ fontSize: 32, letterSpacing: 2, color: "var(--mc-text)" }}>
          {event.name}
        </h2>
        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "var(--mc-muted)", marginTop: 8 }}>
          This cube is in view-only mode
        </p>
      </div>
    );
  }

  /* ── Contributor mode (has access) ── */
  if (event && hasAccess) {
    return (
      <div
        className="relative min-h-screen"
        style={{ background: "var(--mc-bg)" }}
      >
        {/* Placeholder cube area */}
        <div className="flex min-h-screen flex-col items-center justify-center">
          <p className="font-logo" style={{ fontSize: 18, marginBottom: 16 }}>MemoryCube</p>
          <h2 className="font-heading" style={{ fontSize: 32, letterSpacing: 2, color: "var(--mc-text)" }}>
            {event.name}
          </h2>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "var(--mc-muted)", marginTop: 8 }}>
            Contributor mode
          </p>
        </div>
        <ContributorUpload eventId={event.id} eventName={event.name} />
      </div>
    );
  }

  /* ── Entry screen ── */
  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center px-4"
      style={{
        background: "var(--mc-bg)",
      }}
    >
      {/* Radial glow */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(192,132,252,0.06), transparent)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      <div className="relative z-10 flex flex-col items-center" style={{ maxWidth: 440, width: "100%" }}>
        {/* Logo */}
        <p className="font-logo" style={{ fontSize: 18, marginBottom: 48 }}>
          MemoryCube
        </p>

        {/* Card */}
        <div
          style={{
            width: "100%",
            background: "#09081A",
            border: "1px solid rgba(192,132,252,0.2)",
            borderRadius: 16,
            padding: 40,
          }}
        >
          {/* Eyebrow */}
          <p
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 8,
              letterSpacing: 4,
              color: "var(--mc-accent)",
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            YOU'VE BEEN INVITED
          </p>

          {/* Event name */}
          <h1
            className="font-heading"
            style={{ fontSize: 40, letterSpacing: 2, color: "var(--mc-text)", marginBottom: 8 }}
          >
            {event?.name}
          </h1>

          {/* Sub */}
          <p
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 10,
              color: "var(--mc-muted)",
              marginBottom: 32,
            }}
          >
            Add your photos to this memory
          </p>

          {/* Divider */}
          <div style={{ height: 1, background: "var(--mc-border)", marginBottom: 24 }} />

          {/* Name input */}
          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 7,
                letterSpacing: 3,
                color: "var(--mc-muted)",
                textTransform: "uppercase",
                display: "block",
                marginBottom: 6,
              }}
            >
              YOUR NAME
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="What should we call you?"
              onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(); }}
              style={{
                width: "100%",
                background: "var(--mc-bg)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8,
                padding: "12px 16px",
                fontFamily: "'Space Mono', monospace",
                fontSize: 12,
                color: "var(--mc-text)",
                outline: "none",
                transition: "border-color 150ms ease, box-shadow 150ms ease",
                boxSizing: "border-box",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "var(--mc-green)";
                e.currentTarget.style.boxShadow = "0 0 0 3px rgba(61,255,192,0.1)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                e.currentTarget.style.boxShadow = "none";
              }}
            />
          </div>

          {/* Submit button */}
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || submitting}
            className="w-full mc-btn-primary"
            style={{
              padding: 14,
              opacity: !name.trim() || submitting ? 0.5 : 1,
              transition: "all 200ms ease",
            }}
            onMouseEnter={(e) => {
              if (name.trim() && !submitting) {
                e.currentTarget.style.background = "#d4a8ff";
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 8px 24px rgba(192,132,252,0.3)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "var(--mc-accent)";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            {submitting ? "JOINING..." : "JOIN THIS MEMORY →"}
          </button>
        </div>

        {/* Footnote */}
        <p
          className="text-center mt-5"
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 8,
            color: "var(--mc-muted)",
          }}
        >
          No account needed · Your photos are private to this event
        </p>
      </div>
    </div>
  );
};

export default EventPage;
