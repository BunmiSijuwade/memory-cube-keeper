import { useCallback, useEffect, useRef, useState } from "react";
import { Highlife } from "./highlife";
import { christmasInLagos } from "./story";

type Props = { onClose: () => void };

const story = christmasInLagos;
const last = story.scenes.length - 1;
const hasRecordings = story.scenes.some((sc) => sc.audio);

/** Full-screen story with captions, a generated highlife groove, and recorded narration when a scene has one. */
export default function StoryPlayer({ onClose }: Props) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [music, setMusic] = useState(true);
  const [voice, setVoice] = useState(true);
  const [ended, setEnded] = useState(false);
  const musicRef = useRef<Highlife | null>(null);
  const token = useRef(0);
  const timer = useRef(0);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopSpeech = () => {
    window.clearTimeout(timer.current);
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    musicRef.current?.duck(false);
  };

  const play = useCallback(
    (i: number) => {
      const my = ++token.current;
      stopSpeech();
      setIndex(i);
      setEnded(false);
      const scene = story.scenes[i];
      const advance = () => {
        if (my !== token.current) return;
        musicRef.current?.duck(false);
        timer.current = window.setTimeout(() => {
          if (my !== token.current) return;
          if (i < last) play(i + 1);
          else {
            setEnded(true);
            setPlaying(false);
            musicRef.current?.stop();
          }
        }, 1300);
      };
      const captionsOnly = () => {
        timer.current = window.setTimeout(advance, Math.max(5500, scene.line.length * 65));
      };
      if (voice && scene.audio) {
        const audio = new Audio(scene.audio);
        audioRef.current = audio;
        audio.onended = advance;
        audio.onerror = captionsOnly;
        musicRef.current?.duck(true);
        audio.play().catch(captionsOnly);
      } else {
        captionsOnly();
      }
    },
    [voice],
  );

  // start on open (the click that opened the player counts as the user gesture for audio)
  useEffect(() => {
    musicRef.current = new Highlife();
    if (music) musicRef.current.start();
    closeBtn.current?.focus();
    play(0);
    return () => {
      token.current++;
      window.clearTimeout(timer.current);
      audioRef.current?.pause();
      musicRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // preload the next photo
  useEffect(() => {
    const next = story.scenes[index + 1];
    if (next) new Image().src = next.img;
  }, [index]);

  const togglePlay = () => {
    if (ended) {
      setPlaying(true);
      if (music) musicRef.current?.start();
      play(0);
      return;
    }
    if (playing) {
      token.current++;
      stopSpeech();
      musicRef.current?.stop();
      setPlaying(false);
    } else {
      setPlaying(true);
      if (music) musicRef.current?.start();
      play(index);
    }
  };

  const go = (i: number) => {
    if (i < 0 || i > last) return;
    if (playing) play(i);
    else {
      token.current++;
      stopSpeech();
      setIndex(i);
      setEnded(false);
    }
  };

  const toggleMusic = () => {
    const on = !music;
    setMusic(on);
    if (on && playing) musicRef.current?.start();
    else musicRef.current?.stop();
  };

  const toggleVoice = () => {
    setVoice((v) => !v);
  };

  // re-run the current scene with the new voice setting
  const firstVoice = useRef(true);
  useEffect(() => {
    if (firstVoice.current) {
      firstVoice.current = false;
      return;
    }
    if (playing) play(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice]);

  const scene = story.scenes[index];

  return (
    <div className="v2-root v2-story" role="dialog" aria-modal="true" aria-label={`${story.title}, ${story.year}`}>
      <div className="v2-story-photo" aria-hidden="true">
        <img key={index} src={scene.img} alt="" />
      </div>
      <div className="v2-story-shade" aria-hidden="true" />

      <div className="v2-story-top">
        <div>
          <div className="v2-mono" style={{ fontSize: 12, letterSpacing: 2, color: "var(--v2-accent)" }}>STORY · {story.year}</div>
          <div style={{ fontSize: 22, fontWeight: 600 }}>{story.title}</div>
        </div>
        <button ref={closeBtn} type="button" className="v2-btn v2-btn-quiet v2-story-glass" onClick={onClose}>Close</button>
      </div>

      <div className="v2-story-caption" aria-live="polite">
        <div className="v2-mono" style={{ fontSize: 12, letterSpacing: 2, color: "#e2c8ff" }}>{scene.place.toUpperCase()}</div>
        <p>{scene.line}</p>
        <span className="sr-only">Photo: {scene.alt}</span>
      </div>

      <div className="v2-story-controls">
        <button type="button" className="v2-btn v2-btn-quiet v2-story-glass" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous scene">‹</button>
        <button type="button" className="v2-btn v2-btn-primary" onClick={togglePlay} style={{ minWidth: 110 }}>
          {ended ? "Replay" : playing ? "Pause" : "Play"}
        </button>
        <button type="button" className="v2-btn v2-btn-quiet v2-story-glass" onClick={() => go(index + 1)} disabled={index === last} aria-label="Next scene">›</button>
        <div className="v2-story-dots" aria-hidden="true">
          {story.scenes.map((_, i) => (
            <span key={i} style={{ background: i === index ? "var(--v2-accent)" : i < index ? "#8d7aa8" : "#4a4560" }} />
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <button type="button" className="v2-btn v2-btn-quiet v2-story-glass" aria-pressed={music} onClick={toggleMusic}>
          Music {music ? "on" : "off"}
        </button>
        {hasRecordings && (
          <button type="button" className="v2-btn v2-btn-quiet v2-story-glass" aria-pressed={voice} onClick={toggleVoice}>
            Narration {voice ? "on" : "off"}
          </button>
        )}
      </div>
    </div>
  );
}
