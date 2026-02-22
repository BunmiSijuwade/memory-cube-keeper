import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

interface BreadcrumbItem {
  label: string;
  path?: string; // if undefined, not clickable (current page)
}

interface NavBarProps {
  showBack?: boolean;
  center?: React.ReactNode;
  rightExtra?: React.ReactNode;
  breadcrumb?: BreadcrumbItem[];
}

const NavBar: React.FC<NavBarProps> = ({ showBack, center, rightExtra, breadcrumb }) => {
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
    <>
      <header
        className="mc-panel fixed top-0 left-0 right-0 flex items-center justify-between px-5"
        style={{
          height: 50,
          zIndex: 100,
          borderBottom: breadcrumb ? "none" : "1px solid var(--mc-border)",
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

      {/* Breadcrumb bar */}
      {breadcrumb && breadcrumb.length > 0 && (
        <div
          className="fixed left-0 right-0 flex items-center px-5"
          style={{
            top: 50,
            height: 28,
            zIndex: 99,
            background: "#04030C",
            borderBottom: "1px solid var(--mc-border)",
          }}
        >
          {breadcrumb.map((item, i) => {
            const isLast = i === breadcrumb.length - 1;
            return (
              <React.Fragment key={i}>
                {i > 0 && (
                  <span
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 8,
                      color: "#C084FC",
                      opacity: 0.35,
                      margin: "0 6px",
                    }}
                  >
                    →
                  </span>
                )}
                <span
                  onClick={item.path ? () => navigate(item.path!) : undefined}
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 8,
                    letterSpacing: 1,
                    color: "#C084FC",
                    opacity: isLast ? 0.9 : 0.6,
                    cursor: item.path ? "pointer" : "default",
                  }}
                >
                  {item.label}
                </span>
              </React.Fragment>
            );
          })}
        </div>
      )}
    </>
  );
};

export default NavBar;
