import { useId } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Clapperboard,
  Compass,
  FileText,
  FolderSearch,
  Images,
  Settings,
  SquareTerminal,
  UserRound,
} from "lucide-react";
import type { FileKind } from "@/lib/os/fs";
import type { AppId } from "@/lib/os/windows";

/* SefOS iconography: generic desktop shapes drawn here (no Apple artwork). */

export function FolderIcon({ size = 56, accent = false }: { size?: number; accent?: boolean }) {
  const id = useId();
  const back = `${id}-back`;
  const front = `${id}-front`;
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 70 56" aria-hidden style={{ filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,.22))" }}>
      <defs>
        <linearGradient id={back} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={accent ? "#5aa9f5" : "#6cb8f2"} />
          <stop offset="1" stopColor={accent ? "#2f86e6" : "#3f97e3"} />
        </linearGradient>
        <linearGradient id={front} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={accent ? "#8fcbff" : "#a4d8fd"} />
          <stop offset="1" stopColor={accent ? "#58adf6" : "#6dbcf5"} />
        </linearGradient>
      </defs>
      <path d="M4 9a4 4 0 0 1 4-4h16.6a4 4 0 0 1 2.9 1.2L31 10h31a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill={`url(#${back})`} />
      <path d="M4 18a4 4 0 0 1 4-4h54a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill={`url(#${front})`} />
      <path d="M8 15h54" stroke="#ffffff" strokeOpacity=".55" strokeWidth="1" />
    </svg>
  );
}

const DOC_TAGS: Record<FileKind, { label: string; color: string }> = {
  doc: { label: "TXT", color: "#8e8e93" },
  paper: { label: "PAPER", color: "#5e5ce6" },
  video: { label: "MP4", color: "#ff9f0a" },
  link: { label: "URL", color: "#0a84ff" },
  image: { label: "JPG", color: "#30b158" },
  pdf: { label: "PDF", color: "#e5453b" },
  app: { label: "APP", color: "#636366" },
};

export function DocIcon({ kind, size = 56, name }: { kind: FileKind; size?: number; name?: string }) {
  const tag = name?.endsWith(".md") ? { label: "MD", color: "#636366" } : DOC_TAGS[kind];
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 48 60" aria-hidden style={{ filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,.2))" }}>
      <path d="M5 3h26l13 13v39a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" fill="#ffffff" stroke="#d1d1d6" strokeWidth="1" />
      <path d="M31 3v11a2 2 0 0 0 2 2h11" fill="#f2f2f7" stroke="#d1d1d6" strokeWidth="1" strokeLinejoin="round" />
      <path d="M10 25h22M10 30h27M10 35h19" stroke="#c7c7cc" strokeWidth="2" strokeLinecap="round" />
      <rect x="8" y="43" width="32" height="10" rx="2.5" fill={tag.color} />
      <text x="24" y="50.6" textAnchor="middle" fontFamily="-apple-system, BlinkMacSystemFont, system-ui, sans-serif" fontSize="6.5" fontWeight="700" fill="#ffffff">
        {tag.label}
      </text>
    </svg>
  );
}

type TileSpec = { glyph: LucideIcon; bg: string; fg: string };

export const APP_TILES: Record<AppId, TileSpec> = {
  finder: { glyph: FolderSearch, bg: "linear-gradient(160deg, #6ec1ff, #0a6cf0)", fg: "#ffffff" },
  photos: { glyph: Images, bg: "linear-gradient(160deg, #ffc35a, #ff5f6d)", fg: "#ffffff" },
  terminal: { glyph: SquareTerminal, bg: "linear-gradient(160deg, #4a4a4f, #111113)", fg: "#f5f5f7" },
  safari: { glyph: Compass, bg: "linear-gradient(160deg, #7fdcff, #1683ff)", fg: "#ffffff" },
  settings: { glyph: Settings, bg: "linear-gradient(160deg, #c7c7cc, #6e6e73)", fg: "#ffffff" },
  resume: { glyph: FileText, bg: "linear-gradient(160deg, #ffffff, #e5e5ea)", fg: "#e5453b" },
  about: { glyph: UserRound, bg: "linear-gradient(160deg, #c38bff, #5e5ce6)", fg: "#ffffff" },
  preview: { glyph: FileText, bg: "linear-gradient(160deg, #ffffff, #dcdce1)", fg: "#3a3a3c" },
  video: { glyph: Clapperboard, bg: "linear-gradient(160deg, #3a3a3c, #0c0c0d)", fg: "#ffffff" },
};

export function AppTile({ app, size = 52 }: { app: AppId; size?: number }) {
  const tile = APP_TILES[app];
  const Glyph = tile.glyph;
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.225,
        background: tile.bg,
        color: tile.fg,
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), inset 0 0 0 0.5px rgba(0,0,0,.12), 0 2px 6px rgba(0,0,0,.22)",
      }}
    >
      <Glyph size={size * 0.52} strokeWidth={1.9} />
    </span>
  );
}
