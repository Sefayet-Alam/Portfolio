import type { CSSProperties } from "react";

/** One four-point star glint. Positions are fixed (no randomness) so SSR and hydration match. */
export type SparkleSpec = { top: string; left: string; size: number; delay?: number; duration?: number };

export function Sparkle({ top, left, size, delay = 0, duration = 2.8 }: SparkleSpec) {
  const style = {
    top,
    left,
    width: size,
    height: size,
    "--sparkle-delay": `${delay}s`,
    "--sparkle-dur": `${duration}s`,
  } as CSSProperties;
  return (
    <svg className="sparkle" style={style} viewBox="0 0 24 24" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M12 0c.6 5.4 3.2 9.1 12 12-8.8 2.9-11.4 6.6-12 12-.6-5.4-3.2-9.1-12-12C8.8 9.1 11.4 5.4 12 0Z"
      />
    </svg>
  );
}

/** A set of glints scattered over the nearest positioned ancestor. */
export function Sparkles({ items }: { items: SparkleSpec[] }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-visible">
      {items.map((item, index) => (
        <Sparkle key={index} {...item} />
      ))}
    </span>
  );
}

/*
 * Three small, slow glints around a section heading. Positions come from a hash of
 * `seed` so every section differs a little but SSR and hydration still match.
 * Deliberately sparse: this is an accent, not decoration.
 */
export function headingSparkles(seed: string): SparkleSpec[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const r = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const pct = (min: number, max: number) => `${(min + r() * (max - min)).toFixed(1)}%`;
  return [
    // Just past the end of the heading, slightly above it: the main glint.
    { top: pct(-38, -18), left: pct(100, 106), size: 13 + Math.round(r() * 3), delay: +(r() * 1.5).toFixed(2), duration: 3.8 },
    // A smaller one just after the last letter, lower down.
    { top: pct(58, 82), left: pct(101, 105), size: 8 + Math.round(r() * 2), delay: +(1.6 + r() * 1.4).toFixed(2), duration: 4.4 },
    // A faint one above the first words.
    { top: pct(-46, -30), left: pct(-4, 22), size: 8 + Math.round(r() * 2), delay: +(2.8 + r() * 1.6).toFixed(2), duration: 4.8 },
  ];
}
