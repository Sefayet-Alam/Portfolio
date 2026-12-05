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

/* SefOS iconography: original shapes in the site palette (no Apple artwork). */

export function FolderIcon({ size = 56, accent = false }: { size?: number; accent?: boolean }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 70 56" aria-hidden>
      <path d="M4 10a5 5 0 0 1 5-5h16l6 6h30a5 5 0 0 1 5 5v31a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" fill={accent ? "#9e1b1b" : "#b52424"} stroke="#141414" strokeWidth="2.5" />
      <path d="M4 20a4 4 0 0 1 4-4h54a4 4 0 0 1 4 4v27a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" fill={accent ? "#ff4b3e" : "#d62828"} stroke="#141414" strokeWidth="2.5" />
      <path d="M10 22h50" stroke="#ffffff" strokeOpacity=".35" strokeWidth="2" />
    </svg>
  );
}

const DOC_TAGS: Record<FileKind, { label: string; color: string }> = {
  doc: { label: "TXT", color: "#141414" },
  paper: { label: "PAPER", color: "#d62828" },
  video: { label: "MP4", color: "#d62828" },
  link: { label: "URL", color: "#2a62d6" },
  image: { label: "JPG", color: "#1f8a5b" },
  pdf: { label: "PDF", color: "#d62828" },
  app: { label: "APP", color: "#141414" },
};

export function DocIcon({ kind, size = 56, name }: { kind: FileKind; size?: number; name?: string }) {
  const tag = name?.endsWith(".md") ? { label: "MD", color: "#141414" } : DOC_TAGS[kind];
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 48 60" aria-hidden>
      <path d="M4 4h28l12 12v38a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z" fill="#ffffff" stroke="#141414" strokeWidth="2.5" />
      <path d="M32 4v12h12" fill="#efece6" stroke="#141414" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M11 26h22M11 32h26M11 38h18" stroke="#141414" strokeOpacity=".18" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="8" y="44" width="32" height="10" rx="2" fill={tag.color} />
      <text x="24" y="51.8" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="7" fontWeight="700" fill="#ffffff">
        {tag.label}
      </text>
    </svg>
  );
}

type TileSpec = { glyph: LucideIcon; bg: string; fg: string };

export const APP_TILES: Record<AppId, TileSpec> = {
  finder: { glyph: FolderSearch, bg: "#141414", fg: "#ffffff" },
  photos: { glyph: Images, bg: "#faf8f5", fg: "#d62828" },
  terminal: { glyph: SquareTerminal, bg: "#0f0f10", fg: "#ff4b3e" },
  safari: { glyph: Compass, bg: "#d62828", fg: "#ffffff" },
  settings: { glyph: Settings, bg: "#d9d5ce", fg: "#141414" },
  resume: { glyph: FileText, bg: "#ffffff", fg: "#d62828" },
  about: { glyph: UserRound, bg: "#efece6", fg: "#141414" },
  preview: { glyph: FileText, bg: "#ffffff", fg: "#141414" },
  video: { glyph: Clapperboard, bg: "#141414", fg: "#ff4b3e" },
};

export function AppTile({ app, size = 52 }: { app: AppId; size?: number }) {
  const tile = APP_TILES[app];
  const Glyph = tile.glyph;
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center border-2 border-[#141414]"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.26,
        background: tile.bg,
        color: tile.fg,
        boxShadow: `${Math.max(2, size / 18)}px ${Math.max(2, size / 18)}px 0 #141414`,
      }}
    >
      <Glyph size={size * 0.5} strokeWidth={2.1} />
    </span>
  );
}
