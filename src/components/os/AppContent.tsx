"use client";

import type { Win } from "@/lib/os/windows";
import { Finder } from "./apps/Finder";
import { About, Browser, Resume, Settings, VideoPlayer } from "./apps/Misc";
import { Photos } from "./apps/Photos";
import { Preview } from "./apps/Preview";
import { Terminal } from "./apps/Terminal";

export function AppContent({ win, compact = false }: { win: Win; compact?: boolean }) {
  switch (win.app) {
    case "finder":
      return <Finder win={win} />;
    case "photos":
      return <Photos win={win} compact={compact} />;
    case "terminal":
      return <Terminal win={win} />;
    case "safari":
      return <Browser />;
    case "settings":
      return <Settings />;
    case "resume":
      return <Resume />;
    case "about":
      return <About />;
    case "preview":
      return <Preview win={win} />;
    case "video":
      return <VideoPlayer win={win} />;
  }
}
