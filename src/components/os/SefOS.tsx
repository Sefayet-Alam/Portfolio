"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ChevronLeft } from "lucide-react";
import os from "@/content/os.json";
import { focusedWindow } from "@/lib/os/windows";
import { AppContent } from "./AppContent";
import { BootScreen } from "./BootScreen";
import { Desktop } from "./Desktop";
import { Dock } from "./Dock";
import { MenuBar } from "./MenuBar";
import { Spotlight } from "./Spotlight";
import { LAUNCHERS, OSProvider, useOS } from "./OSContext";
import { Window } from "./Window";
import { AppTile, FolderIcon } from "./icons";

/** Wallpaper layer: only wallpapers that have been shown are mounted; they crossfade. */
function Wallpaper() {
  const { wallpaper, wallpapers } = useOS();
  const [shown, setShown] = useState<string[]>([wallpaper.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShown((ids) => (ids.includes(wallpaper.id) ? ids : [...ids, wallpaper.id]));
  }, [wallpaper.id]);

  return (
    <div className="absolute inset-0 bg-[#1c1c1e]" aria-hidden>
      {wallpapers
        .filter((w) => shown.includes(w.id))
        .map((w) => (
          <Image
            key={w.id}
            src={w.src}
            alt=""
            fill
            priority={w.id === wallpaper.id}
            sizes="100vw"
            className="object-cover transition-opacity duration-700 ease-out"
            style={{ opacity: w.id === wallpaper.id ? 1 : 0 }}
          />
        ))}
      {wallpaper.credit ? (
        <p className="absolute bottom-24 left-4 text-[11px] text-white/70 [text-shadow:0_1px_2px_rgba(0,0,0,.8)]">
          {wallpaper.credit}
        </p>
      ) : null}
    </div>
  );
}

function DesktopShell() {
  const { wm } = useOS();
  const focused = focusedWindow(wm);
  return (
    <>
      <Wallpaper />
      <Desktop />
      {wm.windows.map((win) => (
        <Window key={win.id} win={win} focused={focused?.id === win.id} dark={win.app === "terminal" || win.app === "video"}>
          <AppContent win={win} />
        </Window>
      ))}
      <MenuBar />
      <Dock />
      <Spotlight />
    </>
  );
}

const SPRINGBOARD = ["projects", "experience", "achievements", "research", "gallery", "about", "resume", "terminal", "settings"];
const MOBILE_DOCK = ["finder", "photos", "safari"];

function MobileIcon({ id, onOpen, light }: { id: string; onOpen: (id: string) => void; light: boolean }) {
  const launcher = LAUNCHERS[id];
  return (
    <button type="button" onClick={() => onOpen(id)} className="flex flex-col items-center gap-1.5">
      {launcher.folder ? (
        <span className="grid h-[60px] w-[60px] place-items-center rounded-[14px] bg-white/25 shadow-[0_2px_6px_rgba(0,0,0,.2)] backdrop-blur-md">
          <FolderIcon size={42} />
        </span>
      ) : (
        <AppTile app={launcher.app} size={60} />
      )}
      <span
        className={`text-[12px] font-medium ${
          light ? "text-[#1d1d1f] [text-shadow:0_1px_0_rgba(255,255,255,.7)]" : "text-white [text-shadow:0_1px_3px_rgba(0,0,0,.8)]"
        }`}
      >
        {launcher.label.replace(".pdf", "")}
      </span>
    </button>
  );
}

/** Phones: a home screen and full-screen app sheets instead of floating windows. */
function MobileShell() {
  const { wm, dispatch, launch, wallpaper } = useOS();
  const top = focusedWindow(wm);
  const light = wallpaper.tone === "light";
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }));
    update();
    const timer = window.setInterval(update, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const open = (id: string) => {
    dispatch({ type: "closeAll" });
    launch(id);
  };

  return (
    <>
      <Wallpaper />
      <div className="absolute inset-0 flex flex-col px-5 pb-5 pt-3">
        <div
          className={`flex items-center justify-between text-[13px] font-semibold ${
            light ? "text-[#1d1d1f]" : "text-white [text-shadow:0_1px_3px_rgba(0,0,0,.5)]"
          }`}
        >
          <Link href="/" className="inline-flex min-h-11 items-center gap-1">
            <ArrowLeft size={15} /> Portfolio
          </Link>
          <span suppressHydrationWarning>{time}</span>
        </div>
        <div className="mt-6 grid grid-cols-4 gap-x-3 gap-y-6">
          {SPRINGBOARD.map((id) => (
            <MobileIcon key={id} id={id} onOpen={open} light={light} />
          ))}
        </div>
        <div className="mt-auto flex justify-around rounded-[30px] bg-white/25 px-4 py-3 backdrop-blur-2xl backdrop-saturate-150">
          {MOBILE_DOCK.map((id) => (
            <button key={id} type="button" aria-label={LAUNCHERS[id].label} onClick={() => open(id)}>
              <AppTile app={LAUNCHERS[id].app} size={56} />
            </button>
          ))}
        </div>
      </div>

      {top ? (
        <section role="dialog" aria-label={top.title} className="sheet-in absolute inset-0 z-50 flex flex-col bg-paper text-ink">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line bg-[var(--os-titlebar)] px-2">
            <button
              type="button"
              onClick={() => dispatch({ type: "close", id: top.id })}
              className="inline-flex min-h-11 items-center gap-0.5 px-2 text-[15px] font-semibold text-accent"
            >
              <ChevronLeft size={20} /> Home
            </button>
            <p className="min-w-0 flex-1 truncate pr-16 text-center text-[15px] font-semibold">{top.title}</p>
          </header>
          <div className="relative min-h-0 flex-1">
            <AppContent win={top} compact />
          </div>
        </section>
      ) : null}
    </>
  );
}

export function SefOS() {
  const [mode, setMode] = useState<"desktop" | "mobile" | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMode(query.matches ? "mobile" : "desktop");
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <main className="sefos fixed inset-0 overflow-hidden bg-black" aria-label={`${os.name} desktop`}>
      <h1 className="sr-only">SefOS: Sefayet Alam&apos;s portfolio as a desktop</h1>
      {mode ? (
        <OSProvider mobile={mode === "mobile"}>
          <Shell mode={mode} />
        </OSProvider>
      ) : null}
    </main>
  );
}

function Shell({ mode }: { mode: "desktop" | "mobile" }) {
  const { booted, setBooted } = useOS();
  return (
    <>
      {mode === "mobile" ? <MobileShell /> : <DesktopShell />}
      {!booted ? <BootScreen onDone={() => setBooted(true)} /> : null}
    </>
  );
}
