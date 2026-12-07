// Original art for List Island, drawn in code: crates, mystery boxes, books, shelf plank.
// Faces are drawn to fill their parent (absolutely positioned), so the parent button
// decides the size and the label sits on top as normal HTML text.

export type FaceTone = "wood" | "mystery" | "open" | "dim" | "found";

const CRATE_TONES: Record<FaceTone, { main: string; edge: string; top: string }> = {
  wood: { main: "#E8A85C", edge: "#9A6B3A", top: "#F5C27D" },
  mystery: { main: "#8B7CF0", edge: "#534AB7", top: "#A99CFF" },
  open: { main: "#FFF3D6", edge: "#E0A458", top: "#FFE2A6" },
  dim: { main: "#E3E7F1", edge: "#C3CADB", top: "#EEF1F8" },
  found: { main: "#B8F0C8", edge: "#22A05A", top: "#D9F8E2" },
};

/** A wooden crate (or a purple mystery box) filling its parent. */
export function CrateFace({ tone = "wood" }: { tone?: FaceTone }) {
  const c = CRATE_TONES[tone];
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    >
      <rect x="3" y="3" width="94" height="94" rx="12" fill={c.main} stroke={c.edge} strokeWidth="5" vectorEffect="non-scaling-stroke" />
      <rect x="3" y="3" width="94" height="20" rx="10" fill={c.top} stroke={c.edge} strokeWidth="5" vectorEffect="non-scaling-stroke" />
      <line x1="10" y1="52" x2="90" y2="52" stroke={c.edge} strokeOpacity="0.35" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <line x1="10" y1="76" x2="90" y2="76" stroke={c.edge} strokeOpacity="0.35" strokeWidth="3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Spine colours for books, picked by value so a book keeps its colour when it moves. */
export const BOOK_COLORS = ["#E0457B", "#F97316", "#F5A524", "#22C55E", "#2D9CDB", "#534AB7", "#A855F7", "#14B8A6"];

export function bookColor(value: number): string {
  return BOOK_COLORS[value % BOOK_COLORS.length];
}

/** A standing book filling its parent. `tone` overrides the colour for hidden/dim/found states. */
export function BookFace({ value, tone }: { value: number; tone?: FaceTone }) {
  const fill =
    tone === "mystery" ? "#8B7CF0" : tone === "dim" ? "#E3E7F1" : tone === "found" ? "#22C55E" : bookColor(value);
  const edge = tone === "dim" ? "#C3CADB" : "rgba(0,0,0,0.28)";
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    >
      <rect x="6" y="2" width="88" height="96" rx="10" fill={fill} stroke={edge} strokeWidth="4" vectorEffect="non-scaling-stroke" />
      <rect x="6" y="12" width="88" height="7" fill="#FFFFFF" opacity="0.45" />
      <rect x="6" y="80" width="88" height="7" fill="#FFFFFF" opacity="0.45" />
    </svg>
  );
}

/** The wooden plank the crates stand on. */
export function ShelfPlank() {
  return (
    <div aria-hidden className="relative h-4 w-full rounded-full bg-[#B7793A] shadow-[0_6px_0_#8A5A2B]">
      <div className="absolute inset-x-3 top-1 h-1 rounded-full bg-[#D49A5C] opacity-70" />
    </div>
  );
}
