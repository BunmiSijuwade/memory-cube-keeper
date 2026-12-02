import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Highlife, StreetAmbience } from "./highlife";
import { fragments } from "./fragments";
import { photos } from "./data";
import { useV2Fonts } from "./useV2Fonts";
import "./v2.css";

type RecState = "idle" | "recording" | "done" | "blocked" | "typing";

const dust = Array.from({ length: 40 }, (_, i) => ({
  left: `${(i * 137.5) % 100}%`,
  top: `${(i * 61.8) % 100}%`,
  size: 1 + (i % 3),
  delay: `${(i % 7) * 0.9}s`,
  dur: `${9 + (i % 5) * 2}s`,
}));

export default function ReliveV2() {
  useV2Fonts();
  const navigate = useNavigate();
  const ambience = useRef<StreetAmbience | null>(null);
  const radio = useRef<Highlife | null>(null);
  const [sound, setSound] = useState({ street: false, horns: false, radio: false });
  const [rec, setRec] = useState<RecState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [text, setText] = useState("");
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const tick = useRef(0);

  useEffect(() => {
    ambience.current = new StreetAmbience();
    radio.current = new Highlife();
    return () => {
      ambience.current?.close();
      radio.current?.close();
      window.clearInterval(tick.current);
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  const toggle = (key: keyof typeof sound) => {
    const on = !sound[key];
    setSound((s) => ({ ...s, [key]: on }));
    if (key === "street") ambience.current?.setStreet(on);
    if (key === "horns") ambience.current?.setHorns(on);
    if (key === "radio") {
      if (on) radio.current?.start();
      else radio.current?.stop();
    }
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setRec("blocked");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const url = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || "audio/webm" }));
        setClipUrl(url);
        setRec("done");
      };
      recorder.current = mr;
      mr.start();
      setSeconds(0);
      setRec("recording");
      window.clearInterval(tick.current);
      tick.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setRec("blocked");
    }
  };

  const stopRecording = () => {
    window.clearInterval(tick.current);
    recorder.current?.stop();
  };

  const keepMemory = () => {
    if (clipUrl) fragments.set({ kind: "voice", url: clipUrl, seconds });
    else if (text.trim()) fragments.set({ kind: "text", text: text.trim() });
    navigate("/restore");
  };

  const canKeep = !!clipUrl || text.trim().length > 0;

  return (
    <div className="v2-root v2-relive">
      <div className="v2-relive-photo" aria-hidden="true">
        <img src={photos.danfo} alt="" />
      </div>
      <div className="v2-relive-haze" aria-hidden="true" />
      {dust.map((d, i) => (
        <span key={i} className="v2-dust" aria-hidden="true" style={{ left: d.left, top: d.top, width: d.size, height: d.size, animationDelay: d.delay, animationDuration: d.dur }} />
      ))}

      <header className="v2-relive-top">
        <Link to="/studio" className="v2-btn v2-btn-quiet v2-story-glass">← Leave the moment</Link>
        <div className="v2-relive-chips">
          <span>Surulere · 14 Dec 1987</span>
          <span>5:40 pm · golden hour</span>
          <span>Harmattan haze, 31°C</span>
        </div>
      </header>

      <main className="v2-relive-main">
        <h1 className="sr-only">Relive: the danfo stop, the week before Christmas</h1>
        <p className="v2-relive-line">
          “The conductor is shouting the stops. Somewhere a radio is playing highlife, and the air tastes like dust.”
        </p>

        <div className="v2-relive-panel">
          <div className="v2-relive-sounds" role="group" aria-label="Sounds of the place">
            <div className="v2-mono v2-relive-label">SOUNDS OF THE PLACE</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <button type="button" aria-pressed={sound.street} onClick={() => toggle("street")} className={`v2-btn v2-chip ${sound.street ? "on" : ""}`}>Street</button>
              <button type="button" aria-pressed={sound.horns} onClick={() => toggle("horns")} className={`v2-btn v2-chip ${sound.horns ? "on" : ""}`}>Bus horns</button>
              <button type="button" aria-pressed={sound.radio} onClick={() => toggle("radio")} className={`v2-btn v2-chip ${sound.radio ? "on" : ""}`}>Highlife radio</button>
            </div>
          </div>

          <div className="v2-relive-remember">
            {rec !== "typing" && rec !== "blocked" && (
              <button
                type="button"
                className={`v2-mic ${rec === "recording" ? "rec" : ""}`}
                onClick={rec === "recording" ? stopRecording : startRecording}
                aria-label={rec === "recording" ? "Stop recording" : "Record what you remember"}
              >
                {rec === "recording" ? (
                  <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" /></svg>
                ) : (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
                )}
              </button>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 22, fontWeight: 600 }}>What do you remember?</div>
              <div aria-live="polite" style={{ fontSize: 14, color: "#d4d0de", lineHeight: 1.45 }}>
                {rec === "idle" && "Say it out loud. Your words become a fragment and help restore this scene."}
                {rec === "recording" && <span><span className="v2-rec-dot" aria-hidden="true" /> Recording · 0:{String(seconds).padStart(2, "0")} · tap the square to stop</span>}
                {rec === "done" && clipUrl && "Got it. Have a listen, then keep it or try again."}
                {rec === "blocked" && "Your mic isn't available here, so type it instead."}
                {rec === "typing" && "Type a line or two. A smell, a sound, who was there."}
              </div>
              {rec === "done" && clipUrl && (
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                  <audio controls src={clipUrl} style={{ height: 40, maxWidth: "100%" }} />
                  <button type="button" className="v2-btn v2-btn-quiet v2-story-glass" onClick={() => { setClipUrl(null); setRec("idle"); }}>Try again</button>
                </div>
              )}
              {(rec === "blocked" || rec === "typing") && (
                <>
                  <label htmlFor="v2-remember" className="sr-only">What do you remember?</label>
                  <textarea id="v2-remember" rows={2} className="v2-ask" value={text} onChange={(e) => setText(e.target.value)} placeholder="We always got off one stop early…" />
                </>
              )}
              {rec === "idle" && (
                <button type="button" className="v2-linkish" onClick={() => setRec("typing")}>Rather type it?</button>
              )}
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <button type="button" className="v2-btn v2-btn-primary" onClick={keepMemory} disabled={!canKeep}>Keep this memory →</button>
            <Link to="/restore" className="v2-btn v2-btn-quiet v2-story-glass">Skip to the restored scene</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
