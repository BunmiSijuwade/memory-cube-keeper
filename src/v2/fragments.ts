/** In-memory store for the memory a visitor records in Relive, so Restore can show it. Nothing is uploaded. */
export type Fragment =
  | { kind: "voice"; url: string; seconds: number }
  | { kind: "text"; text: string };

let current: Fragment | null = null;

export const fragments = {
  get: () => current,
  set: (f: Fragment | null) => {
    if (current?.kind === "voice" && current !== f) URL.revokeObjectURL(current.url);
    current = f;
  },
};
