import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import PhotoCube from "./PhotoCube";
import { photos } from "./data";
import "./v2.css";
import { useV2Fonts } from "./useV2Fonts";

const stars = Array.from({ length: 60 }, (_, i) => ({
  left: `${(i * 137.5) % 100}%`,
  top: `${(i * 61.8) % 100}%`,
  size: i % 4 === 0 ? 2 : 1,
  opacity: 0.12 + (i % 5) * 0.08,
}));

const steps = [
  { n: "Step 1", t: "Connect your photos", b: "Google Photos or upload. We read where and when each was taken.", img: photos.crossing },
  { n: "Step 2", t: "Your cube builds itself", b: "Places, people and years become faces you can turn and open.", img: photos.family },
  { n: "Step 3", t: "Step back inside", b: "Open any moment with its sound, sky and the stories of who was there.", img: photos.danfo },
];

export default function HomeV2() {
  useV2Fonts();
  const [signedIn, setSignedIn] = useState(false);
  const [signInError, setSignInError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSignedIn(!!session?.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(!!session?.user));
    return () => subscription.unsubscribe();
  }, []);

  const signIn = async () => {
    setSignInError("");
    const { error } = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/dashboard" });
    if (error) setSignInError("Sign-in didn't work. Please try again.");
  };
  return (
    <div className="v2-root v2-home">
      {stars.map((s, i) => (
        <span key={i} aria-hidden="true" className="v2-star" style={{ left: s.left, top: s.top, width: s.size, height: s.size, opacity: s.opacity }} />
      ))}
      <div className="v2-home-inner">
        <nav className="v2-nav" aria-label="Main">
          <Link to="/" className="v2-logo" aria-label="MemoryCube home">
            <span className="v2-logo-mark" aria-hidden="true" />
            MEMORYCUBE
          </Link>
          <div style={{ flex: 1 }} />
          <a href="#how" className="v2-hide-sm">How it works</a>
          <Link to="/studio" className="v2-hide-sm">Demo</Link>
          {signedIn ? (
            <Link to="/dashboard">My cubes</Link>
          ) : (
            <button type="button" onClick={signIn} className="v2-nav-btn">Sign in</button>
          )}
        </nav>

        <main className="v2-hero">
          <div className="v2-hero-copy">
            <h1>Walk back into your memories</h1>
            <p>
              MemoryCube turns your photos into a cube you can turn, open and step inside. Every place, person and year,
              with the sounds and stories that go with them.
            </p>
            <div className="v2-hero-ctas">
              <Link to="/build" className="v2-btn v2-btn-primary v2-btn-lg">Connect Google Photos</Link>
              <Link to="/studio" className="v2-btn v2-btn-quiet v2-btn-lg">Try the Lagos demo</Link>
            </div>
            <div className="v2-muted">Private by default. Nothing is shared until you choose.</div>
            {signInError && <div role="alert" style={{ color: "#ffb4c6", fontSize: 14 }}>{signInError}</div>}
          </div>
          <div className="v2-hero-stage">
            <div className="v2-hero-glow" aria-hidden="true" />
            <PhotoCube size={300} />
          </div>
        </main>

        <section id="how" aria-label="How it works" className="v2-steps">
          {steps.map((s) => (
            <div key={s.n} className="v2-step">
              <img src={s.img} alt="" loading="lazy" />
              <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                <div className="v2-step-n">{s.n}</div>
                <div className="v2-step-t">{s.t}</div>
                <div className="v2-step-b">{s.b}</div>
              </div>
            </div>
          ))}
        </section>

        <footer className="v2-muted" style={{ padding: "32px 0 24px" }}>
          Built by{" "}
          <a href="https://bunmi-portfolio.vercel.app/" style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 4 }}>Bunmi Sijuwade</a>
        </footer>
      </div>
    </div>
  );
}
