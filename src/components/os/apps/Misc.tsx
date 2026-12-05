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
          <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-[#141414] bg-accent text-white shadow-[4px_4px_0_#141414] transition-transform duration-200 group-hover:scale-105">
            <Play size={30} fill="currentColor" className="ml-1" />
          </span>
          <span className="absolute bottom-4 left-4 rounded-full bg-black/70 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-white">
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
      <div className="flex items-center gap-2 border-b-2 border-[#141414] bg-paper-2 px-3 py-2">
        <button
          type="button"
          aria-label="Reload"
          onClick={() => setKey((k) => k + 1)}
          className="grid h-8 w-8 place-items-center rounded-md hover:bg-black/5"
        >
          <RotateCw size={15} />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border-2 border-[#141414] bg-card px-3 py-1 text-[13px]">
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
      <div className="flex items-center justify-between gap-2 border-b-2 border-[#141414] bg-paper-2 px-3 py-2">
        <p className="text-[13px] font-semibold">Sefayet_Alam_Resume.pdf</p>
        <div className="flex gap-2">
          <a href={href} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-full border-2 border-[#141414] bg-card px-3 text-[12px] font-semibold">
            Open <ArrowUpRight size={13} />
          </a>
          <a href={href} download className="inline-flex h-8 items-center gap-1.5 rounded-full border-2 border-[#141414] bg-accent px-3 text-[12px] font-semibold text-accent-ink">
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
      <span className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-[#141414] shadow-[4px_4px_0_#141414]">
        <Image src={profile.portrait ?? "/images/portrait.jpg"} alt="Sefayet Alam" fill sizes="96px" className="object-cover object-top" />
      </span>
      <h1 className="mt-4 text-2xl font-extrabold tracking-[-0.03em]">{profile.name}</h1>
      <p className="mt-1 text-[14px] text-muted">
        {profile.title} · {profile.location}
      </p>
      <p className="mt-4 max-w-sm text-[14px] leading-6 text-ink/85">{profile.about?.[0]}</p>
      <dl className="mt-5 grid w-full max-w-sm grid-cols-3 gap-2">
        {(profile.stats ?? []).map((stat) => (
          <div key={stat.label} className="rounded-lg border-2 border-[#141414] bg-paper-2 p-2">
            <dt className="sr-only">{stat.label}</dt>
            <dd className="text-lg font-extrabold">{stat.value}</dd>
            <p className="text-[10px] leading-tight text-muted">{stat.label}</p>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => launch("resume")} className="hard-btn">
          Résumé
        </button>
        <a href={`mailto:${profile.email}`} className="hard-btn hard-btn-accent">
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
      <h2 className="text-xl font-extrabold tracking-[-0.02em]">Wallpaper</h2>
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
                className={`block w-full overflow-hidden rounded-xl border-2 text-left transition-transform duration-200 hover:-translate-y-0.5 ${
                  active ? "border-accent shadow-[4px_4px_0_var(--accent)]" : "border-[#141414] shadow-[3px_3px_0_#141414]"
                }`}
              >
                <span className="relative block aspect-[16/10]">
                  <Image src={w.src} alt="" fill sizes="220px" className="object-cover" />
                </span>
                <span className="flex items-center justify-between border-t-2 border-[#141414] bg-card px-2.5 py-1.5 text-[12px] font-semibold">
                  {w.name}
                  {active ? <span className="h-2 w-2 rounded-full bg-accent" aria-hidden /> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-8 text-xl font-extrabold tracking-[-0.02em]">Appearance</h2>
      <div className="mt-3 inline-flex rounded-full border-2 border-[#141414] p-1">
        {(["light", "dark"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={resolvedTheme === mode}
            onClick={() => setTheme(mode)}
            className={`h-9 rounded-full px-5 text-[13px] font-semibold capitalize ${
              resolvedTheme === mode ? "bg-ink text-paper" : "text-ink"
            }`}
          >
            {mode}
          </button>
        ))}
      </div>
    </div>
  );
}
