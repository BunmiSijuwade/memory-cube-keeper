import React from "react";

type Role = "owner" | "contributor" | "viewer";

interface Props {
  role: Role;
}

const STYLES: Record<Role, { bg: string; border: string; color: string; label: string }> = {
  owner: {
    bg: "rgba(192,132,252,0.1)",
    border: "rgba(192,132,252,0.3)",
    color: "var(--mc-accent)",
    label: "OWNER",
  },
  contributor: {
    bg: "rgba(61,255,192,0.1)",
    border: "rgba(61,255,192,0.3)",
    color: "var(--mc-green)",
    label: "CONTRIBUTOR",
  },
  viewer: {
    bg: "rgba(91,168,255,0.1)",
    border: "rgba(91,168,255,0.3)",
    color: "var(--mc-blue)",
    label: "VIEWER",
  },
};

const PermissionBadge: React.FC<Props> = ({ role }) => {
  const s = STYLES[role];
  return (
    <div
      style={{
        fontFamily: "'Space Mono', monospace",
        fontSize: 7,
        letterSpacing: 1.5,
        padding: "4px 10px",
        borderRadius: 12,
        background: s.bg,
        border: `1px solid ${s.border}`,
        color: s.color,
        textTransform: "uppercase",
        fontWeight: 700,
      }}
    >
      {s.label}
    </div>
  );
};

export default PermissionBadge;
