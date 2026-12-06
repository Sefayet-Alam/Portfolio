"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, Download, ExternalLink, Lock, Play, RotateCw } from "lucide-react";
import { useTheme } from "next-themes";
import { profile, youtubeId, youtubeThumb } from "@/lib/content";
import type { Win } from "@/lib/os/windows";
import { useOS } from "../OSContext";

/** Video player: privacy-mode YouTube, loaded only after the user presses play. */
export function VideoPlayer({ win }: { win: Win }) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(win.props.url);
  if (!id) return <p className="p-6 text-sm text-muted">This video is not available.</p>;
  return (
    <div className="relative h-full bg-black">
      {playing ? (
        <iframe
          title={win.title}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`Play ${win.title}`}>
          <Image src={youtubeThumb(win.props.url)!} alt="" fill sizes="860px" className="object-cover opacity-80" />
          <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white backdrop-blur-md transition-transform duration-200 group-hover:scale-105">
            <Play size={30} fill="currentColor" className="ml-1" />
          </span>
          <span className="absolute bottom-4 left-4 rounded-md bg-black/60 px-2.5 py-1 text-[12px] font-medium text-white">
            Press play · streams from YouTube
          </span>
        </button>
      )}
    </div>
  );
}

/** Browser: the portfolio itself, same origin, inside the OS. */
export function Browser() {
  const [key, setKey] = useState(0);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-line bg-[var(--os-titlebar)] px-3 py-2">
        <button
          type="button"
          aria-label="Reload"
          onClick={() => setKey((k) => k + 1)}
          className="grid h-8 w-8 place-items-center rounded-md hover:bg-black/5"
        >
          <RotateCw size={15} />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-black/[.06] px-3 py-1 text-[13px] dark:bg-white/10">
          <Lock size={12} className="shrink-0 text-muted" />
          <span className="truncate">sefayet-alam.vercel.app</span>
        </div>
        <a href="/" target="_blank" rel="noreferrer" aria-label="Open in a new tab" className="grid h-8 w-8 place-items-center rounded-md hover:bg-black/5">
          <ExternalLink size={15} />
        </a>
      </div>
      <iframe key={key} title="Sefayet Alam portfolio" src="/" className="min-h-0 w-full flex-1 bg-paper" />
    </div>
  );
}

export function Resume() {
  const href = profile.links.resume;
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-[var(--os-titlebar)] px-3 py-2">
        <p className="text-[13px] font-semibold">Sefayet_Alam_Resume.pdf</p>
        <div className="flex gap-2">
          <a href={href} target="_blank" rel="noreferrer" className="os-btn">
            Open <ArrowUpRight size={13} />
          </a>
          <a href={href} download className="os-btn os-btn-primary">
            Download <Download size={13} />
          </a>
        </div>
      </div>
      <iframe title="Résumé" src={`${href}#view=FitH`} className="min-h-0 w-full flex-1 bg-white" />
    </div>
  );
}

export function About() {
  const { launch } = useOS();
  return (
    <div className="flex h-full flex-col items-center overflow-auto px-6 py-7 text-center">
      {/* shrink-0: in a short window the flex column would otherwise squash the photo. */}
      <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full shadow-[0_4px_14px_rgba(0,0,0,.2)]">
        <Image src={profile.portrait ?? "/images/portrait.jpg"} alt="Sefayet Alam" fill sizes="96px" className="object-cover object-[50%_22%]" />
      </span>
      <h1 className="mt-4 text-2xl font-bold tracking-[-0.02em]">{profile.name}</h1>
      <p className="mt-1 text-[14px] text-muted">
        {profile.title} · {profile.location}
      </p>
      <p className="mt-4 max-w-sm text-[14px] leading-6 text-ink/85">{profile.about?.[0]}</p>
      <dl className="mt-5 grid w-full max-w-sm grid-cols-3 gap-2">
        {(profile.stats ?? []).map((stat) => (
          <div key={stat.label} className="rounded-lg bg-paper-2 p-2">
            <dt className="sr-only">{stat.label}</dt>
            <dd className="text-lg font-semibold">{stat.value}</dd>
            <p className="text-[10px] leading-tight text-muted">{stat.label}</p>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => launch("resume")} className="os-btn">
          Résumé
        </button>
        <a href={`mailto:${profile.email}`} className="os-btn os-btn-primary">
          Email me
        </a>
      </div>
    </div>
  );
}

export function Settings() {
  const { wallpapers, wallpaper, setWallpaper } = useOS();
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <div className="h-full overflow-auto p-6">
      <h2 className="text-xl font-bold tracking-[-0.01em]">Wallpaper</h2>
      <p className="mt-1 text-[13px] text-muted">Pick one. It is saved on this device. The terminal can do it too: wallpaper next</p>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {wallpapers.map((w) => {
          const active = w.id === wallpaper.id;
          return (
            <li key={w.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setWallpaper(w.id)}
                className={`block w-full overflow-hidden rounded-xl text-left transition-transform duration-200 hover:-translate-y-0.5 ${
                  active ? "ring-[3px] ring-[#0a84ff]" : "ring-1 ring-line shadow-[0_2px_8px_rgba(0,0,0,.08)]"
                }`}
              >
                <span className="relative block aspect-[16/10]">
                  <Image src={w.src} alt="" fill sizes="220px" className="object-cover" />
                </span>
                <span className="flex items-center justify-between bg-card px-2.5 py-1.5 text-[12px] font-medium">
                  {w.name}
                  {active ? <span className="h-2 w-2 rounded-full bg-accent" aria-hidden /> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-8 text-xl font-bold tracking-[-0.01em]">Appearance</h2>
      <div className="mt-3 inline-flex rounded-lg bg-black/[.06] p-0.5 dark:bg-white/10">
        {(["light", "dark"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={resolvedTheme === mode}
            onClick={() => setTheme(mode)}
            className={`h-8 rounded-md px-5 text-[13px] font-medium capitalize ${
              resolvedTheme === mode ? "bg-card text-ink shadow-[0_1px_3px_rgba(0,0,0,.15)]" : "text-ink"
            }`}
          >
            {mode}
          </button>
        ))}
      </div>
    </div>
  );
}
