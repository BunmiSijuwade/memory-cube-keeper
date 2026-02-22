import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

interface NavBarProps {
  /** Show a back arrow next to the logo */
  showBack?: boolean;
  /** Extra elements to render in the center (e.g. breadcrumb) */
  center?: React.ReactNode;
  /** Extra elements to render on the right before auth buttons */
  rightExtra?: React.ReactNode;
}

const NavBar: React.FC<NavBarProps> = ({ showBack, center, rightExtra }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSignIn = async () => {
    const { error } = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + "/dashboard",
    });
    if (error) console.error("Sign-in error:", error);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const linkStyle: React.CSSProperties = {
    fontFamily: "'Space Mono', monospace",
    fontSize: 9,
    letterSpacing: 1,
    padding: "6px 14px",
    borderRadius: 20,
    border: "1px solid var(--mc-border)",
    background: "transparent",
    color: "var(--mc-text)",
    cursor: "pointer",
    whiteSpace: "nowrap",
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header
      className="mc-panel fixed top-0 left-0 right-0 flex items-center justify-between px-5"
      style={{
        height: 50,
        zIndex: 100,
        borderBottom: "1px solid var(--mc-border)",
        background: "#04030C",
      }}
    >
      {/* Left: logo + optional back */}
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            onClick={() => (user ? navigate("/dashboard") : navigate("/"))}
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 12,
              color: "var(--mc-muted)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            ←
          </button>
        )}
        <span
          className="font-logo cursor-pointer"
          style={{ fontSize: 15 }}
          onClick={() => navigate("/")}
        >
          MemoryCube
        </span>
      </div>

      {/* Center */}
      {center && <div className="flex-1 flex justify-center">{center}</div>}

      {/* Right */}
      <div className="flex items-center gap-2">
        {rightExtra}
        {user ? (
          <>
            {!isActive("/dashboard") && (
              <button onClick={() => navigate("/dashboard")} style={linkStyle}>
                MY CUBES
              </button>
            )}
            {!isActive("/build") && (
              <button onClick={() => navigate("/build")} style={linkStyle}>
                BUILD NEW
              </button>
            )}
            <button onClick={handleSignOut} style={{ ...linkStyle, color: "var(--mc-muted)" }}>
              SIGN OUT
            </button>
          </>
        ) : (
          <button
            onClick={handleSignIn}
            style={{
              ...linkStyle,
              background: "#C084FC",
              color: "#07060F",
              border: "none",
              fontWeight: 700,
              letterSpacing: 2,
            }}
          >
            SIGN IN
          </button>
        )}
      </div>
    </header>
  );
};

export default NavBar;
