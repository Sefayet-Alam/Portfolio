"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import os from "@/content/os.json";
import { albums, resolvePath, type FsNode } from "@/lib/os/fs";
import { initialWm, wmReducer, type AppId, type WinProps, type WmAction, type WmState } from "@/lib/os/windows";

export type Wallpaper = (typeof os.wallpapers)[number];

export const APPS: Record<AppId, { name: string; size: { w: number; h: number }; singleton: boolean }> = {
  finder: { name: "Finder", size: { w: 860, h: 540 }, singleton: false },
  photos: { name: "Photos", size: { w: 960, h: 620 }, singleton: true },
  terminal: { name: "Terminal", size: { w: 720, h: 460 }, singleton: false },
  safari: { name: "Browser", size: { w: 1100, h: 700 }, singleton: true },
  settings: { name: "Settings", size: { w: 760, h: 520 }, singleton: true },
  resume: { name: "Résumé", size: { w: 760, h: 680 }, singleton: true },
  about: { name: "About Sefayet", size: { w: 560, h: 460 }, singleton: true },
  preview: { name: "Preview", size: { w: 680, h: 600 }, singleton: false },
  video: { name: "Player", size: { w: 860, h: 540 }, singleton: false },
};

/** Desktop / dock launchers. Folder launchers open Finder at a path. */
export const LAUNCHERS: Record<string, { label: string; app: AppId; props?: WinProps; folder?: boolean }> = {
  finder: { label: "Finder", app: "finder", props: { path: "" } },
  projects: { label: "Projects", app: "finder", props: { path: "/Projects" }, folder: true },
  experience: { label: "Experience", app: "finder", props: { path: "/Experience" }, folder: true },
  achievements: { label: "Achievements", app: "finder", props: { path: "/Achievements" }, folder: true },
  research: { label: "Research", app: "finder", props: { path: "/Research" }, folder: true },
  gallery: { label: "Gallery", app: "photos", props: { album: "recent" }, folder: true },
  photos: { label: "Photos", app: "photos", props: { album: "recent" } },
  terminal: { label: "Terminal", app: "terminal" },
  safari: { label: "Browser", app: "safari" },
  settings: { label: "Settings", app: "settings" },
  resume: { label: "Résumé.pdf", app: "resume" },
  about: { label: "About Me", app: "about" },
};

type OSValue = {
  wm: WmState;
  dispatch: React.Dispatch<WmAction>;
  openApp: (app: AppId, props?: WinProps, title?: string) => void;
  openPath: (path: string) => boolean;
  launch: (id: string) => void;
  wallpaper: Wallpaper;
  setWallpaper: (id: string) => void;
  wallpapers: Wallpaper[];
  reboot: () => void;
  booted: boolean;
  setBooted: (value: boolean) => void;
  mobile: boolean;
};

const OSCtx = createContext<OSValue | null>(null);

export function useOS() {
  const value = useContext(OSCtx);
  if (!value) throw new Error("useOS must be used inside <OSProvider>");
  return value;
}

const WALLPAPER_KEY = "sefos:wallpaper";

function nodeTitle(node: FsNode) {
  return node.type === "dir" ? node.name : node.name;
}

export function OSProvider({ children, mobile }: { children: React.ReactNode; mobile: boolean }) {
  const [wm, dispatch] = useReducer(wmReducer, initialWm);
  const [wallpaperId, setWallpaperId] = useState<string>(os.defaultWallpaper);
  const [booted, setBooted] = useState(false);

  // Restore the saved wallpaper after mount (localStorage may be blocked).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(WALLPAPER_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved && os.wallpapers.some((w) => w.id === saved)) setWallpaperId(saved);
    } catch {
      /* storage unavailable: keep default */
    }
  }, []);

  const setWallpaper = useCallback((id: string) => {
    if (!os.wallpapers.some((w) => w.id === id)) return;
    setWallpaperId(id);
    try {
      localStorage.setItem(WALLPAPER_KEY, id);
    } catch {
      /* ignore */
    }
  }, []);

  const openApp = useCallback(
    (app: AppId, props: WinProps = {}, title?: string) => {
      const viewport =
        typeof window === "undefined" ? { w: 1280, h: 800 } : { w: window.innerWidth, h: window.innerHeight };
      dispatch({
        type: "open",
        app,
        props,
        title: title ?? APPS[app].name,
        size: APPS[app].size,
        singleton: APPS[app].singleton,
        viewport,
      });
    },
    [],
  );

  const openPath = useCallback(
    (path: string) => {
      const node = resolvePath(path);
      if (!node) return false;
      if (node.type === "dir") {
        if (node.path.toLowerCase().startsWith("/gallery/")) {
          const album = albums.find((a) => a.name.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") === node.name);
          openApp("photos", { album: album?.id ?? "recent" });
        } else {
          openApp("finder", { path: node.path }, node.name);
        }
        return true;
      }
      switch (node.kind) {
        case "doc":
        case "paper":
          openApp("preview", { path: node.path }, nodeTitle(node));
          return true;
        case "video":
          openApp("video", { url: node.url, title: node.path.split("/").slice(-2, -1)[0] }, `${node.path.split("/").slice(-2, -1)[0]} — demo`);
          return true;
        case "link":
          if (node.url) window.open(node.url, "_blank", "noopener,noreferrer");
          return true;
        case "pdf":
          openApp("resume");
          return true;
        case "image": {
          const album = albums.find((a) => a.photos.includes(node.photo!));
          openApp("photos", { album: album?.id, photoIndex: album?.photos.indexOf(node.photo!) });
          return true;
        }
        default:
          return false;
      }
    },
    [openApp],
  );

  const launch = useCallback(
    (id: string) => {
      const launcher = LAUNCHERS[id];
      if (!launcher) return;
      const title = launcher.folder ? launcher.label : undefined;
      openApp(launcher.app, launcher.props ?? {}, title);
    },
    [openApp],
  );

  const reboot = useCallback(() => {
    dispatch({ type: "closeAll" });
    try {
      sessionStorage.removeItem("sefos:booted");
    } catch {
      /* ignore */
    }
    setBooted(false);
  }, []);

  const wallpaper = os.wallpapers.find((w) => w.id === wallpaperId) ?? os.wallpapers[0];

  const value = useMemo<OSValue>(
    () => ({
      wm,
      dispatch,
      openApp,
      openPath,
      launch,
      wallpaper,
      setWallpaper,
      wallpapers: os.wallpapers,
      reboot,
      booted,
      setBooted,
      mobile,
    }),
    [wm, openApp, openPath, launch, wallpaper, setWallpaper, reboot, booted, mobile],
  );

  return <OSCtx.Provider value={value}>{children}</OSCtx.Provider>;
}
