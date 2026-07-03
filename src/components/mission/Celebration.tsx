"use client";

import { useState } from "react";

const PIECES = ["⭐", "🎉", "✨", "🌟", "🎊"];

interface CelebrationProps {
  celebrationKey: number;
}

function makePieces() {
  return Array.from({ length: 18 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.3,
    duration: 0.9 + Math.random() * 0.6,
    emoji: PIECES[i % PIECES.length],
    size: 18 + Math.random() * 16,
  }));
}

export default function Celebration({ celebrationKey }: CelebrationProps) {
  // Generated once per mount (this component only mounts when a celebration
  // should play), not recomputed on re-render.
  const [pieces] = useState(makePieces);

  return (
    <div
      key={celebrationKey}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="celebration-piece"
          style={{
            left: `${piece.left}%`,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            fontSize: `${piece.size}px`,
          }}
        >
          {piece.emoji}
        </span>
      ))}
    </div>
  );
}
