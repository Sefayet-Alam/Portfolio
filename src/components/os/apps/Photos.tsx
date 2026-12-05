"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { albums } from "@/lib/os/fs";
import type { Win } from "@/lib/os/windows";

/** Gallery: albums from the old village stories plus recent photos, with a story lightbox. */
export function Photos({ win, compact = false }: { win: Win; compact?: boolean }) {
  const [albumId, setAlbumId] = useState(win.props.album ?? "recent");
  const [open, setOpen] = useState<number | null>(win.props.photoIndex ?? null);

  // Follow re-targeting from Finder / Terminal.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (win.props.album) setAlbumId(win.props.album);
    setOpen(win.props.photoIndex ?? null);
  }, [win.props.album, win.props.photoIndex]);

  const album = albums.find((a) => a.id === albumId) ?? albums[0];
  const photo = open !== null ? album.photos[open] : null;

  const count = album.photos.length;
  const step = (delta: number) => setOpen((i) => (i === null ? i : (i + delta + count) % count));

  const lightboxOpen = open !== null;
  useEffect(() => {
    if (!lightboxOpen) return;
    const move = (delta: number) => setOpen((i) => (i === null ? i : (i + delta + count) % count));
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") move(1);
      else if (event.key === "ArrowLeft") move(-1);
      else if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, count]);

  return (
    <div className={`relative flex h-full min-h-0 ${compact ? "flex-col" : ""}`}>
      <nav
        aria-label="Albums"
        className={
          compact
            ? "flex shrink-0 gap-2 overflow-x-auto border-b border-line bg-[var(--os-sidebar)] p-3"
            : "flex w-48 shrink-0 flex-col gap-0.5 border-r border-line bg-[var(--os-sidebar)] p-2.5"
        }
      >
        {!compact ? <p className="px-2 pb-1 text-[11px] font-semibold text-muted">Albums</p> : null}
        {albums.map((a) => {
          const active = a.id === album.id;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setAlbumId(a.id);
                setOpen(null);
              }}
              className={`flex shrink-0 items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-[13px] font-medium ${
                active ? "bg-black/10 text-ink dark:bg-white/15" : "text-ink hover:bg-[var(--os-hover)]"
              }`}
            >
              {a.name}
              <span className="text-[12px] text-muted">{a.photos.length}</span>
            </button>
          );
        })}
      </nav>

      <div className="min-h-0 flex-1 overflow-auto p-4">
        <h2 className="text-xl font-bold tracking-[-0.01em]">{album.name}</h2>
        <p className="mt-0.5 text-[13px] text-muted">
          {album.photos.length} photos · click one to read the story behind it
        </p>
        <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">
          {album.photos.map((p, index) => (
            <li key={`${p.src}-${index}`}>
              <button
                type="button"
                onClick={() => setOpen(index)}
                className="group block w-full overflow-hidden rounded-lg bg-paper-2 text-left"
              >
                <span className="relative block aspect-square overflow-hidden">
                  <Image
                    src={p.src}
                    alt={`${p.title}${p.subtitle ? `, ${p.subtitle}` : ""}`}
                    fill
                    sizes="200px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </span>
                <span className="block truncate px-1 py-1.5 text-[12px] font-medium">{p.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {photo ? (
        <div
          role="dialog"
          aria-label={photo.title}
          className="absolute inset-0 z-10 flex flex-col bg-black/95 text-[#f5f5f7] md:flex-row"
        >
          <div className="relative min-h-0 flex-1">
            <Image src={photo.src} alt={`${photo.title}${photo.subtitle ? `, ${photo.subtitle}` : ""}`} fill sizes="70vw" className="object-contain p-4" />
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => step(-1)}
              className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 backdrop-blur-md hover:bg-white/30"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => step(1)}
              className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 backdrop-blur-md hover:bg-white/30"
            >
              <ChevronRight size={20} />
            </button>
          </div>
          <aside className="max-h-[42%] w-full shrink-0 overflow-auto border-t-2 border-white/15 p-5 md:max-h-none md:w-80 md:border-l-2 md:border-t-0">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[12px] font-medium text-white/55">
                {photo.album} · {open! + 1}/{album.photos.length}
              </p>
              <button
                type="button"
                aria-label="Close photo"
                onClick={() => setOpen(null)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/30"
              >
                <X size={16} />
              </button>
            </div>
            <h3 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.01em]">{photo.title}</h3>
            {photo.subtitle ? <p className="mt-1 text-sm text-white/60">{photo.subtitle}</p> : null}
            <div className="mt-4 space-y-3 text-[14px] leading-6 text-white/85">
              {photo.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="mt-6 text-[12px] text-white/40">← → to browse · Esc to close</p>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
