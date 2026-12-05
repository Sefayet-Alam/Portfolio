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
