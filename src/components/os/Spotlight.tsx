"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Calculator, Image as ImageIcon, Moon, RotateCcw, Search, Sun, TerminalSquare } from "lucide-react";
import { fsRoot, type FsNode } from "@/lib/os/fs";
import type { AppId } from "@/lib/os/windows";
import { APPS, LAUNCHERS, useOS } from "./OSContext";
import { AppTile, DocIcon, FolderIcon } from "./icons";

/** Anything can open Spotlight with `window.dispatchEvent(new Event(SPOTLIGHT_EVENT))`. */
export const SPOTLIGHT_EVENT = "sefos:spotlight";

type Group = "Calculator" | "Applications" | "Folders" | "Documents" | "Photos" | "Actions";
type Result = {
  id: string;
  group: Group;
  title: string;
  subtitle: string;
  icon: ReactNode;
  bigIcon?: ReactNode; // larger icon for the preview pane
  haystack: string; // name-ish text, matched strongly
  body?: string; // full text, matched weakly
  run: () => void;
  preview?: { heading: string; meta?: string; lines?: string[]; image?: string };
};

const GROUP_ORDER: Group[] = ["Calculator", "Applications", "Folders", "Documents", "Photos", "Actions"];
const SEARCHABLE_APPS: AppId[] = ["finder", "photos", "terminal", "safari", "settings", "resume", "about"];

/* ---------- tiny safe arithmetic (no eval) ---------- */
function calculate(input: string): number | null {
  const src = input.replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/");
  if (!/^[\d.+\-*/%^()]+$/.test(src) || !/\d/.test(src) || !/[+\-*/%^]/.test(src.replace(/^-/, ""))) return null;
  let i = 0;
  const peek = () => src[i];
  const number = (): number => {
    const start = i;
    while (i < src.length && /[\d.]/.test(src[i])) i++;
    const value = Number(src.slice(start, i));
    if (start === i || Number.isNaN(value)) throw new Error("number");
    return value;
  };
  const factor = (): number => {
    if (peek() === "-") return i++, -factor();
    if (peek() === "+") return i++, factor();
    if (peek() === "(") {
      i++;
      const value = expr();
      if (src[i++] !== ")") throw new Error("paren");
      return value;
    }
    return number();
  };
  const power = (): number => {
    const base = factor();
    if (peek() === "^") return i++, Math.pow(base, power());
    return base;
  };
  const term = (): number => {
    let value = power();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = src[i++];
      const rhs = power();
      value = op === "*" ? value * rhs : op === "/" ? value / rhs : value % rhs;
    }
    return value;
  };
  const expr = (): number => {
    let value = term();
    while (peek() === "+" || peek() === "-") value = src[i++] === "+" ? value + term() : value - term();
    return value;
  };
  try {
    const value = expr();
    return i === src.length && Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

/** 0 = no match; higher is better. */
function score(result: Result, q: string) {
  const title = result.title.toLowerCase();
  if (title === q) return 100;
  if (title.startsWith(q)) return 80;
  if (title.split(/[\s\-_/.]+/).some((word) => word.startsWith(q))) return 60;
  if (result.haystack.includes(q)) return 40;
  if (result.body?.includes(q)) return 15;
  // Every query word appears somewhere: still a (weak) hit.
  const words = q.split(/\s+/).filter(Boolean);
  if (words.length > 1 && words.every((w) => result.haystack.includes(w) || result.body?.includes(w))) return 10;
  return 0;
}

function SmallGlyph({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <span className="grid h-7 w-7 place-items-center rounded-[7px] text-white shadow-sm" style={{ background: tone }}>
      {children}
    </span>
  );
}

export function Spotlight() {
  const { openApp, openPath, launch, wallpapers, setWallpaper, reboot } = useOS();
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  // Shortcuts: Cmd/Ctrl+K or Cmd/Ctrl+Space toggle; Escape closes. The menu bar fires SPOTLIGHT_EVENT.
  useEffect(() => {
    const toggle = () => {
      setOpen((value) => !value);
      setQuery("");
      setActive(0);
    };
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && (event.key.toLowerCase() === "k" || event.code === "Space")) {
        event.preventDefault();
        toggle();
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(SPOTLIGHT_EVENT, toggle);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(SPOTLIGHT_EVENT, toggle);
    };
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Static index: apps, every node in the virtual file system, and actions.
  const index = useMemo<Result[]>(() => {
    const items: Result[] = SEARCHABLE_APPS.map((app) => ({
      id: `app:${app}`,
      group: "Applications",
      title: APPS[app].name,
      subtitle: "Application",
      icon: <AppTile app={app} size={28} />,
      bigIcon: <AppTile app={app} size={64} />,
      haystack: `${APPS[app].name} ${app}`.toLowerCase(),
      run: () => {
        const launcher = Object.entries(LAUNCHERS).find(([, l]) => l.app === app && !l.folder);
        if (launcher) launch(launcher[0]);
        else openApp(app);
      },
      preview: { heading: APPS[app].name, meta: "Application" },
    }));

    const seen = new Set<string>();
    const walk = (node: FsNode) => {
      if (node.type === "dir") {
        if (node.path && node.path !== "/") {
          items.push({
            id: `dir:${node.path}`,
            group: "Folders",
            title: node.name,
            subtitle: node.path,
            icon: <FolderIcon size={28} />,
            bigIcon: <FolderIcon size={76} />,
            haystack: `${node.name} ${node.path}`.toLowerCase(),
            run: () => openPath(node.path),
            preview: {
              heading: node.name,
              meta: `Folder · ${node.children.length} item${node.children.length === 1 ? "" : "s"}`,
              lines: node.children.slice(0, 6).map((child) => child.name),
            },
          });
        }
        node.children.forEach(walk);
        return;
      }
      const isPhoto = node.kind === "image" && node.photo;
      // A story can hold several photos with one title; list it once.
      if (isPhoto) {
        const key = `photo:${node.photo!.album}:${node.photo!.title}`;
        if (seen.has(key)) return;
        seen.add(key);
      }
      items.push({
        id: `file:${node.path}`,
        group: isPhoto ? "Photos" : "Documents",
        title: isPhoto ? node.photo!.title : node.name,
        subtitle: isPhoto ? `${node.photo!.album} · Photos` : node.path,
        icon: isPhoto ? (
          <span className="relative h-7 w-7 overflow-hidden rounded-[6px] shadow-sm">
            <Image src={node.photo!.src} alt="" fill sizes="28px" className="object-cover" />
          </span>
        ) : (
          <DocIcon kind={node.kind} size={28} name={node.name} />
        ),
        bigIcon: isPhoto ? undefined : <DocIcon kind={node.kind} size={72} name={node.name} />,
        haystack: `${node.name} ${node.doc?.heading ?? ""} ${node.photo?.title ?? ""} ${node.photo?.album ?? ""}`.toLowerCase(),
        body: node.text.toLowerCase(),
        run: () => openPath(node.path),
        preview: isPhoto
          ? { heading: node.photo!.title, meta: node.photo!.subtitle ?? node.photo!.album, image: node.photo!.src }
          : {
              heading: node.doc?.heading ?? node.name,
              meta: node.doc?.meta ?? node.doc?.subheading ?? node.path,
              lines: (node.doc?.bullets ?? node.text.split("\n")).filter(Boolean).slice(0, 4),
            },
      });
    };
    walk(fsRoot);

    const dark = resolvedTheme === "dark";
    items.push(
      {
        id: "act:theme",
        group: "Actions",
        title: dark ? "Turn On Light Mode" : "Turn On Dark Mode",
        subtitle: "Appearance",
        icon: <SmallGlyph tone="linear-gradient(#5e5ce6,#3634a3)">{dark ? <Sun size={15} /> : <Moon size={15} />}</SmallGlyph>,
        haystack: "dark mode light mode appearance theme",
        run: () => setTheme(dark ? "light" : "dark"),
        preview: { heading: dark ? "Light Mode" : "Dark Mode", meta: "Switch the appearance of SefOS and the portfolio" },
      },
      {
        id: "act:terminal",
        group: "Actions",
        title: "New Terminal Window",
        subtitle: "Terminal",
        icon: <SmallGlyph tone="linear-gradient(#4a4a4a,#1e1e1e)"><TerminalSquare size={15} /></SmallGlyph>,
        haystack: "new terminal window shell console",
        run: () => openApp("terminal"),
      },
      {
        id: "act:restart",
        group: "Actions",
        title: "Restart SefOS",
        subtitle: "System",
        icon: <SmallGlyph tone="linear-gradient(#8e8e93,#636366)"><RotateCcw size={15} /></SmallGlyph>,
        haystack: "restart reboot system",
        run: reboot,
      },
      {
        id: "act:home",
        group: "Actions",
        title: "Back to the Main Page",
        subtitle: "Leave SefOS",
        icon: <SmallGlyph tone="linear-gradient(#3b9bff,#0a7cf0)"><ArrowLeft size={15} /></SmallGlyph>,
        haystack: "back to main page portfolio home exit leave quit",
        run: () => router.push("/"),
        preview: { heading: "Main page", meta: "Return to the portfolio site" },
      },
      ...wallpapers.map((w) => ({
        id: `wall:${w.id}`,
        group: "Actions" as const,
        title: `Wallpaper: ${w.name}`,
        subtitle: "Desktop & Wallpaper",
        icon: <SmallGlyph tone="linear-gradient(#30b158,#1f8a43)"><ImageIcon size={15} /></SmallGlyph>,
        haystack: `wallpaper background desktop ${w.name}`.toLowerCase(),
        run: () => setWallpaper(w.id),
        preview: { heading: w.name, meta: "Set as wallpaper", image: w.src },
      })),
    );
    return items;
  }, [launch, openApp, openPath, reboot, resolvedTheme, router, setTheme, setWallpaper, wallpapers]);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!q) return index.filter((r) => r.group === "Applications" || r.id === "act:home");
    const hits: Result[] = [];
    const value = calculate(q);
    if (value !== null) {
      const shown = Number.isInteger(value) ? value.toLocaleString("en-US") : String(+value.toPrecision(12));
      hits.push({
        id: "calc",
        group: "Calculator",
        title: `= ${shown}`,
        subtitle: `${query.trim()} · press Enter to copy`,
        icon: <SmallGlyph tone="linear-gradient(#ff9f0a,#e07a00)"><Calculator size={15} /></SmallGlyph>,
        haystack: "",
        run: () => void navigator.clipboard?.writeText(String(value)).catch(() => {}),
        preview: { heading: shown, meta: query.trim() },
      });
    }
    const scored = index
      .map((r) => ({ r, s: score(r, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s);
    // Cap each group so one noisy group cannot bury the others.
    const perGroup = new Map<Group, number>();
    for (const { r } of scored) {
      const n = perGroup.get(r.group) ?? 0;
      if (n >= 6) continue;
      perGroup.set(r.group, n + 1);
      hits.push(r);
    }
    return hits;
  }, [index, q, query]);

  // Display order: top hit first, then grouped.
  const ordered = useMemo(() => {
    if (!q || !results.length) return results;
    const [top, ...rest] = results;
    return [top, ...GROUP_ORDER.flatMap((g) => rest.filter((r) => r.group === g))];
  }, [q, results]);

  const selected = ordered[Math.min(active, ordered.length - 1)];

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  const choose = (result?: Result) => {
    if (!result) return;
    setOpen(false);
    result.run();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(ordered.length - 1, i + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(selected);
    }
  };

  // Section header for row i ("Top Hit", then the group name); shown when it changes.
  const headerAt = (i: number) => (q ? (i === 0 ? "Top Hit" : ordered[i].group) : null);

  return (
    <div className="fixed inset-0 z-[9500]" onPointerDown={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Spotlight Search"
        onPointerDown={(event) => event.stopPropagation()}
        className="sheet-in absolute left-1/2 top-[16vh] w-[min(720px,calc(100vw-32px))] -translate-x-1/2 overflow-hidden rounded-[16px] border border-black/10 bg-[var(--os-popover)] shadow-[0_24px_70px_rgba(0,0,0,.35),0_0_0_0.5px_rgba(0,0,0,.12)] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/10"
      >
        <div className="flex items-center gap-3 px-4">
          <Search size={20} className="shrink-0 text-muted" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Spotlight Search"
            aria-label="Spotlight Search"
            aria-controls="spotlight-results"
            aria-activedescendant={selected ? `spot-${selected.id}` : undefined}
            className="h-[52px] w-full bg-transparent text-[20px] font-light text-ink outline-none placeholder:text-muted/70"
            spellCheck={false}
            autoComplete="off"
          />
          <kbd className="hidden shrink-0 rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted sm:block">esc</kbd>
        </div>

        {ordered.length ? (
          <div className="flex max-h-[min(440px,60vh)] border-t border-line">
            <div ref={listRef} id="spotlight-results" role="listbox" className="w-full overflow-y-auto py-1.5 sm:w-[55%]">
              {!q ? <p className="px-4 pb-1 pt-1.5 text-[11px] font-semibold text-muted">Suggestions</p> : null}
              {ordered.map((result, i) => {
                const header = headerAt(i);
                const showHeader = header && (i === 0 || header !== headerAt(i - 1));
                const isActive = i === active;
                return (
                  <div key={result.id}>
                    {showHeader ? <p className="px-4 pb-1 pt-2 text-[11px] font-semibold text-muted">{header}</p> : null}
                    <button
                      type="button"
                      id={`spot-${result.id}`}
                      role="option"
                      aria-selected={isActive}
                      data-index={i}
                      onPointerMove={() => setActive(i)}
                      onClick={() => choose(result)}
                      className={`mx-1.5 flex w-[calc(100%-12px)] items-center gap-3 rounded-[8px] px-2.5 py-1.5 text-left ${
                        isActive ? "bg-[#0a84ff] text-white" : "text-ink"
                      }`}
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center">{result.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium">{result.title}</span>
                        <span className={`block truncate text-[11.5px] ${isActive ? "text-white/80" : "text-muted"}`}>{result.subtitle}</span>
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {selected?.preview ? (
              <div className="hidden w-[45%] border-l border-line p-5 sm:block">
                {selected.preview.image ? (
                  <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-[10px] bg-black/5">
                    <Image src={selected.preview.image} alt="" fill sizes="300px" className="object-cover" />
                  </div>
                ) : (
                  <div className="mb-4 grid place-items-center py-2">{selected.bigIcon ?? selected.icon}</div>
                )}
                <p className="text-[15px] font-semibold leading-snug text-ink">{selected.preview.heading}</p>
                {selected.preview.meta ? <p className="mt-1 text-[12px] text-muted">{selected.preview.meta}</p> : null}
                {selected.preview.lines?.length ? (
                  <ul className="mt-3 space-y-1.5 border-t border-line pt-3">
                    {selected.preview.lines.map((line) => (
                      <li key={line} className="line-clamp-2 text-[12px] leading-[1.45] text-ink/80">
                        {line}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : q ? (
          <p className="border-t border-line px-4 py-5 text-[13px] text-muted">No results for “{query.trim()}”</p>
        ) : null}
      </div>
    </div>
  );
}
