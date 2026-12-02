import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import PhotoCube from "./PhotoCube";
import StoryPlayer from "./StoryPlayer";
import { familyPeople, photos, studioChapters, type Badge } from "./data";
import { useV2Fonts } from "./useV2Fonts";
import "./v2.css";

type Msg =
  | { id: number; from: "mc" | "me" | "relative"; text: string; who?: string; img?: string }
  | { id: number; from: "voice"; who: string; img: string; length: string };

const filters: { id: "all" | Badge; label: string }[] = [
  { id: "all", label: "Photos" },
  { id: "people", label: "People" },
  { id: "voice", label: "Voice notes" },
  { id: "music", label: "Music" },
  { id: "story", label: "Stories" },
];

const badgeLabel: Record<Badge, string> = { voice: "Voice note", story: "Story", music: "Music", people: "People" };

function Wave({ played = 16 }: { played?: number }) {
  const bars = useMemo(
    () => Array.from({ length: 34 }, (_, i) => 6 + Math.round(Math.abs(Math.sin(i * 0.7) * 12 + Math.sin(i * 0.23) * 7))),
    [],
  );
  return (
    <span className="s2-wave" aria-hidden="true">
      {bars.map((h, i) => (
        <span key={i} style={{ height: h, opacity: i < played ? 1 : 0.35 }} />
      ))}
    </span>
  );
}

export default function StudioV2() {
  useV2Fonts();
  const [chapterId, setChapterId] = useState("lagos");
  const [filter, setFilter] = useState<"all" | Badge>("all");
  const [storyOpen, setStoryOpen] = useState(false);
  const [confirm, setConfirm] = useState<"pending" | "yes" | "no" | "asked">("pending");
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<Msg[]>([]);
  const [toast, setToast] = useState("");
  const [selectedYear, setSelectedYear] = useState<Record<string, number>>({});

  const chapter = studioChapters.find((c) => c.id === chapterId) ?? studioChapters[0];
  const sel = selectedYear[chapter.id] ?? chapter.selected;

  const showToast = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(""), 2600);
  };

  const invite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      showToast("Invite link copied. Send it to your family.");
    } catch {
      showToast(`Share this link with your family: ${window.location.origin}`);
    }
  };

  const thread: Msg[] = [];
  if (confirm === "yes") {
    thread.push({ id: 1, from: "relative", who: "Mum", img: familyPeople[1].img, text: "Yes, that's Grandma! She sent you a voice note." });
    thread.push({ id: 2, from: "voice", who: "Grandma", img: photos.grandma, length: "1:10" });
    thread.push({ id: 3, from: "mc", text: "Added to Surulere street. 1990 is still faded. Want me to ask your cousins about it?" });
  }
  if (confirm === "no") {
    thread.push({ id: 4, from: "mc", text: "Thanks. Who is it? Type their name below, or tap Ask family and I'll ask everyone in this chapter." });
  }
  if (confirm === "asked") {
    thread.push({ id: 5, from: "mc", text: "Sent to the 7 people in this chapter. Replies will show up here." });
  }

  const send = (e?: FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const base = Date.now();
    setSent((list) => [
      ...list,
      { id: base, from: "me", text },
      { id: base + 1, from: "mc", text: "Got it. I've sent that to your family. Their answers will appear here." },
    ]);
    setDraft("");
  };

  const year = chapter.years[sel];
  const m = chapter.moment;

  return (
    <div className="v2-root s2">
      <header className="s2-head">
        <Link to="/" className="v2-logo s2-logo" aria-label="MemoryCube home">
          <span className="v2-logo-mark" aria-hidden="true" />
          MEMORYCUBE
        </Link>
        <div className="s2-divider" aria-hidden="true" />
        <div style={{ minWidth: 0 }}>
          <h1 className="s2-title">{chapter.title}</h1>
          <div className="s2-sub">{chapter.sub}</div>
        </div>
        <div className="s2-faces">
          {familyPeople.map((p, i) => (
            <img key={p.name} src={p.img} alt={p.name} style={{ objectPosition: p.pos, marginLeft: i ? -10 : 0 }} />
          ))}
          <span className="s2-more" aria-hidden="true">+{Math.max(0, chapter.people - 3)}</span>
          <span className="s2-sub" style={{ marginLeft: 10 }}>{chapter.people} people in this chapter</span>
        </div>
        <div style={{ flex: 1 }} />
        <div className="s2-ring-wrap">
          <div className="s2-ring" role="img" aria-label={`${chapter.restored}% restored`} style={{ background: `conic-gradient(#c084fc 0 ${chapter.restored}%, #2a2438 ${chapter.restored}% 100%)` }}>
            <span>{chapter.restored}%</span>
          </div>
          <span className="s2-sub">restored</span>
        </div>
        <button type="button" className="v2-btn v2-btn-quiet" onClick={invite}>Invite family</button>
      </header>

      <div className="s2-body">
        <main className="s2-main">
          <div className="s2-top">
            <div className="s2-cube-col">
              <div className="s2-cube-glow" aria-hidden="true" />
              <PhotoCube size={230} showControls={false} />
              <div className="s2-chapters" role="group" aria-label="Choose a chapter">
                <div className="s2-sub" style={{ width: "100%", textAlign: "center" }}>Choose a chapter</div>
                {studioChapters.map((c) => (
                  <button key={c.id} type="button" aria-pressed={c.id === chapter.id} className={`s2-chip ${c.id === chapter.id ? "on" : ""}`} onClick={() => setChapterId(c.id)}>
                    {c.chip}
                  </button>
                ))}
              </div>
            </div>

            <section className="s2-moment" aria-label="Selected moment">
              <img key={m.img} src={m.img} alt={m.alt} />
              <div className="s2-moment-shade" aria-hidden="true" />
              <div className="s2-tags">
                <span>{m.when}</span>
                <span>{m.extra}</span>
                {chapter.id === "lagos" && confirm === "yes" && <span style={{ color: "#c6f25a" }}>✓ Confirmed by you</span>}
              </div>
              <div className="s2-moment-copy">
                <h2>{m.title}</h2>
                {m.voice ? (
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
                    <span className="s2-voice">
                      <span className="s2-voice-icon" aria-hidden="true">
                        <svg width="12" height="12" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="#c6f25a" /></svg>
                      </span>
                      <Wave />
                      <span>{m.voice}</span>
                    </span>
                    {m.quote && <span className="s2-quote">“{m.quote}”</span>}
                  </div>
                ) : (
                  <div className="s2-quote">No voice notes for this moment yet. Ask the family who was there.</div>
                )}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  <Link to="/relive" className="v2-btn v2-btn-primary v2-btn-lg">Step inside</Link>
                  {m.story && (
                    <button type="button" className="v2-btn v2-btn-quiet v2-btn-lg v2-story-glass" onClick={() => setStoryOpen(true)}>
                      Play “Christmas in Lagos”
                    </button>
                  )}
                  <Link to="/restore" className="v2-btn v2-btn-quiet v2-btn-lg v2-story-glass">See what's restored</Link>
                </div>
              </div>
            </section>
          </div>

          <section className="s2-years" aria-label="Your years">
            <div className="s2-years-head">
              <h2>Your years</h2>
              <span className="s2-sub">Faded tiles still need memories</span>
              <div style={{ flex: 1 }} />
              <div role="group" aria-label="Show" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {filters.map((f) => (
                  <button key={f.id} type="button" aria-pressed={filter === f.id} className={`s2-chip ${filter === f.id ? "on" : ""}`} onClick={() => setFilter(f.id)}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="s2-strip">
              {chapter.years.map((y, i) => {
                const match = filter === "all" || y.badges.includes(filter);
                const isSel = i === sel;
                return (
                  <button
                    key={y.label}
                    type="button"
                    className={`s2-tile ${isSel ? "sel" : ""} ${y.faded ? "faded" : ""}`}
                    style={{ opacity: match ? 1 : 0.25 }}
                    aria-pressed={isSel}
                    aria-label={`${y.label}${y.faded ? ", needs memories" : ""}${y.badges.length ? `, has ${y.badges.map((b) => badgeLabel[b]).join(", ")}` : ""}`}
                    onClick={() => setSelectedYear((s) => ({ ...s, [chapter.id]: i }))}
                  >
                    <span className="s2-tile-img">
                      <img src={y.img} alt="" loading="lazy" />
                      {y.badges.includes("voice") && <span className="s2-badge voice" aria-hidden="true">●</span>}
                      {y.badges.includes("story") && <span className="s2-badge story" aria-hidden="true">STORY</span>}
                    </span>
                    <span className="s2-tile-label">{y.label}</span>
                  </button>
                );
              })}
            </div>
            {year && (
              <div className="s2-sub" aria-live="polite" style={{ marginTop: 8 }}>
                {year.label}: {year.faded ? "faded, add a photo, voice note or story to bring it back." : year.badges.length ? year.badges.map((b) => badgeLabel[b]).join(" · ") : "photos only so far."}
              </div>
            )}
          </section>
        </main>

        <aside className="s2-family" aria-label="Ask the family">
          <div style={{ padding: "20px 20px 10px" }}>
            <h2 className="s2-family-title">Ask the family</h2>
            <div className="s2-sub">MemoryCube asks about the gaps. Your people fill them in.</div>
          </div>
          <div className="s2-thread" aria-live="polite">
            <div className="s2-msg mc">
              <span className="s2-mc-mark" aria-hidden="true" />
              <div className="s2-bubble">
                <div className="s2-confirm-photo">
                  <img src={photos.grandma} alt="A woman in a yellow scarf holding a child" />
                  <span className="s2-face-ring" aria-hidden="true" />
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  <span className="s2-data">Surulere · from photo data</span>
                  <span className="s2-data">Dec 1987 · from photo data</span>
                </div>
                <div>Is this <b>Grandma</b>? She's tagged in 9 photos from this street.</div>
                {confirm === "pending" ? (
                  <div style={{ display: "flex", gap: 6 }}>
                    <button type="button" className="v2-btn v2-btn-primary" style={{ flex: 1, padding: 0 }} onClick={() => setConfirm("yes")}>Yes</button>
                    <button type="button" className="v2-btn v2-btn-quiet" style={{ flex: 1, padding: 0 }} onClick={() => setConfirm("no")}>Not quite</button>
                    <button type="button" className="v2-btn v2-btn-quiet" style={{ flex: 1.3, padding: 0 }} onClick={() => setConfirm("asked")}>Ask family</button>
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="s2-sub">{confirm === "yes" ? "You said yes." : confirm === "no" ? "You said not quite." : "You asked the family."}</span>
                    <button type="button" className="v2-linkish" onClick={() => setConfirm("pending")}>Change</button>
                  </div>
                )}
              </div>
            </div>
            {[...thread, ...sent].map((msg) =>
              msg.from === "voice" ? (
                <div key={msg.id} className="s2-msg them">
                  <img src={msg.img} alt={msg.who} className="s2-avatar" />
                  <span className="s2-voice small">
                    <span className="s2-voice-icon" aria-hidden="true">
                      <svg width="10" height="10" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="#c6f25a" /></svg>
                    </span>
                    <span>{msg.who} · voice note {msg.length}</span>
                  </span>
                </div>
              ) : msg.from === "relative" ? (
                <div key={msg.id} className="s2-msg them">
                  <img src={msg.img} alt={msg.who} className="s2-avatar" />
                  <div className="s2-bubble them">{msg.text}</div>
                </div>
              ) : msg.from === "me" ? (
                <div key={msg.id} className="s2-msg them">
                  <span className="s2-avatar me" aria-hidden="true">You</span>
                  <div className="s2-bubble them">{msg.text}</div>
                </div>
              ) : (
                <div key={msg.id} className="s2-msg mc">
                  <span className="s2-mc-mark" aria-hidden="true" />
                  <div className="s2-bubble">{msg.text}</div>
                </div>
              ),
            )}
          </div>
          <form className="s2-compose" onSubmit={send}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["Ask cousins about 1990", "What song was playing?"].map((s) => (
                <button key={s} type="button" className="s2-chip" onClick={() => setDraft(s)}>{s}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <label htmlFor="s2-ask" className="sr-only">Ask your family or MemoryCube</label>
              <input id="s2-ask" className="s2-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask your family or MemoryCube…" />
              <button type="submit" className="v2-btn v2-btn-primary" disabled={!draft.trim()}>Send</button>
            </div>
          </form>
        </aside>
      </div>

      {toast && <div className="s2-toast" role="status">{toast}</div>}
      {storyOpen && <StoryPlayer onClose={() => setStoryOpen(false)} />}
    </div>
  );
}
