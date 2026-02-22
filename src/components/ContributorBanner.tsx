import React, { useEffect, useState, useRef } from "react";

interface ContributorInfo {
  name: string;
  photoCount: number;
}

interface Props {
  ownerName: string;
  contributors: ContributorInfo[];
}

function hashColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  const hues = ["#C084FC", "#3DFFC0", "#5BA8FF", "#FF6B9D", "#FCD34D", "#FF7A3D"];
  return hues[Math.abs(h) % hues.length];
}

const ContributorBanner: React.FC<Props> = ({ ownerName, contributors }) => {
  const [visible, setVisible] = useState(true);
  const lastScroll = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setVisible(y <= lastScroll.current || y < 10);
      lastScroll.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="fixed left-0 right-0 flex items-center justify-between px-5"
      style={{
        top: 50,
        height: 36,
        zIndex: 98,
        background: "rgba(61,255,192,0.05)",
        borderBottom: "1px solid rgba(61,255,192,0.15)",
        transform: visible ? "translateY(0)" : "translateY(-100%)",
        transition: "transform 250ms ease",
      }}
    >
      <span
        style={{
          fontFamily: "'Space Mono', monospace",
          fontSize: 8,
          color: "var(--mc-green)",
          letterSpacing: 1,
        }}
      >
        SHARED BY {ownerName.toUpperCase()} · {contributors.length} CONTRIBUTOR{contributors.length !== 1 ? "S" : ""}
      </span>

      <div className="flex">
        {contributors.slice(0, 6).map((c, i) => {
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
                marginLeft: i > 0 ? -4 : 0,
                border: "2px solid var(--mc-surface)",
                position: "relative",
                zIndex: 6 - i,
              }}
            >
              {initials}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ContributorBanner;
