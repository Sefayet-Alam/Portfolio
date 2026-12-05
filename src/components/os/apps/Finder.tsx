"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, List } from "lucide-react";
import { displayPath, resolvePath, type FsNode } from "@/lib/os/fs";
import type { Win } from "@/lib/os/windows";
import { useOS } from "../OSContext";
import { DocIcon, FolderIcon } from "../icons";

const FAVOURITES = [
  { label: "Home", path: "" },
  { label: "Projects", path: "/Projects" },
  { label: "Experience", path: "/Experience" },
  { label: "Achievements", path: "/Achievements" },
  { label: "Research", path: "/Research" },
  { label: "Gallery", path: "/Gallery" },
  { label: "Documents", path: "/Documents" },
];

function NodeIcon({ node, size = 56 }: { node: FsNode; size?: number }) {
  return node.type === "dir" ? <FolderIcon size={size} /> : <DocIcon kind={node.kind} size={size} name={node.name} />;
}

function describe(node: FsNode) {
  if (node.type === "dir") return `${node.children.length} item${node.children.length === 1 ? "" : "s"}`;
  return { doc: "Document", paper: "Paper", video: "Video", link: "Web link", image: "Photo", pdf: "PDF document", app: "Application" }[node.kind];
}

export function Finder({ win }: { win: Win }) {
  const { dispatch, openPath } = useOS();
  const [history, setHistory] = useState<string[]>([win.props.path ?? ""]);
  const [cursor, setCursor] = useState(0);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<string | null>(null);

  // If the window is re-targeted (e.g. Terminal `open Projects`), follow it.
  const target = win.props.path ?? "";
  const [lastTarget, setLastTarget] = useState(target);
  if (target !== lastTarget) {
    setLastTarget(target);
    setHistory([...history.slice(0, cursor + 1), target]);
    setCursor(cursor + 1);
  }

  const path = history[cursor] ?? "";
  const node = resolvePath(path);
  const items = useMemo(() => (node && node.type === "dir" ? node.children : []), [node]);

  const go = (next: string) => {
    setHistory((h) => [...h.slice(0, cursor + 1), next]);
    setCursor((c) => c + 1);
    setSelected(null);
    const title = resolvePath(next)?.name ?? "Home";
    dispatch({ type: "update", id: win.id, title: next ? title : "Home" });
  };

  const open = (item: FsNode) => {
    if (item.type === "dir" && !item.path.toLowerCase().startsWith("/gallery/")) go(item.path);
    else openPath(item.path);
  };

  const crumbs = path.split("/").filter(Boolean);

  return (
    <div className="flex h-full min-h-0">
      <nav aria-label="Favourites" className="hidden w-44 shrink-0 flex-col gap-0.5 border-r border-line bg-[var(--os-sidebar)] p-2.5 sm:flex">
        <p className="px-2 pb-1 text-[11px] font-semibold text-muted">Favourites</p>
        {FAVOURITES.map((fav) => {
          const active = path === fav.path;
          return (
            <button
              key={fav.label}
              type="button"
              onClick={() => go(fav.path)}
              className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] font-medium ${
                active ? "bg-black/10 text-ink dark:bg-white/15" : "text-ink hover:bg-[var(--os-hover)]"
              }`}
            >
              <span className="h-3.5 w-3.5 shrink-0 rounded-[3px] bg-gradient-to-b from-[#8fcbff] to-[#3f97e3]" aria-hidden />
              {fav.label}
            </button>
          );
        })}
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-1.5 border-b border-rule-strong px-3 py-2">
          <button
            type="button"
            aria-label="Back"
            disabled={cursor === 0}
            onClick={() => setCursor((c) => c - 1)}
            className="grid h-8 w-8 place-items-center rounded-md hover:bg-black/5 disabled:opacity-30"
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            aria-label="Forward"
            disabled={cursor >= history.length - 1}
            onClick={() => setCursor((c) => c + 1)}
            className="grid h-8 w-8 place-items-center rounded-md hover:bg-black/5 disabled:opacity-30"
          >
            <ChevronRight size={17} />
          </button>
          <ol className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden text-[13px]">
            <li>
              <button type="button" onClick={() => go("")} className="rounded px-1 font-semibold hover:bg-black/5">
                ~
              </button>
            </li>
            {crumbs.map((crumb, index) => {
              const target = `/${crumbs.slice(0, index + 1).join("/")}`;
              return (
                <li key={target} className="flex min-w-0 items-center gap-1">
                  <span className="text-muted">/</span>
                  <button type="button" onClick={() => go(target)} className="truncate rounded px-1 hover:bg-black/5">
                    {crumb}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="flex rounded-md border border-rule-strong">
            <button
              type="button"
              aria-label="Icon view"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
              className={`grid h-7 w-8 place-items-center ${view === "grid" ? "bg-ink text-paper" : ""}`}
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className={`grid h-7 w-8 place-items-center ${view === "list" ? "bg-ink text-paper" : ""}`}
            >
              <List size={14} />
            </button>
          </div>
        </div>

        <div
          className="min-h-0 flex-1 overflow-auto p-4"
          onClick={(event) => event.target === event.currentTarget && setSelected(null)}
        >
          {items.length === 0 ? (
            <p className="p-6 text-sm text-muted">This folder is empty.</p>
          ) : view === "grid" ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(108px,1fr))] gap-2">
              {items.map((item) => (
                <li key={item.path}>
                  <button
                    type="button"
                    onClick={() => setSelected(item.path)}
                    onDoubleClick={() => open(item)}
                    onKeyDown={(event) => event.key === "Enter" && open(item)}
                    className={`flex w-full flex-col items-center gap-1.5 rounded-lg p-2 text-center outline-none ${
                      selected === item.path ? "bg-black/10 dark:bg-white/15" : "hover:bg-[var(--os-hover)]"
                    }`}
                  >
                    <span className="grid h-16 place-items-center">
                      <NodeIcon node={item} />
                    </span>
                    <span className="line-clamp-2 break-all text-[12px] font-medium leading-tight">{item.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="text-[11px] uppercase tracking-[0.1em] text-muted">
                  <th className="pb-2 font-medium">Name</th>
                  <th className="pb-2 font-medium">Kind</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.path}
                    tabIndex={0}
                    onClick={() => setSelected(item.path)}
                    onDoubleClick={() => open(item)}
                    onKeyDown={(event) => event.key === "Enter" && open(item)}
                    className={`cursor-default outline-none ${selected === item.path ? "bg-[#0a84ff] text-white" : "odd:bg-black/[.03] dark:odd:bg-white/[.04]"}`}
                  >
                    <td className="flex items-center gap-2 py-1.5 pl-1">
                      <NodeIcon node={item} size={20} />
                      {item.name}
                    </td>
                    <td className="py-1.5 opacity-70">{describe(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <footer className="border-t border-rule-strong px-4 py-1.5 text-[11px] text-muted">
          {displayPath(path)} · {items.length} item{items.length === 1 ? "" : "s"} · double-click to open
        </footer>
      </div>
    </div>
  );
}
