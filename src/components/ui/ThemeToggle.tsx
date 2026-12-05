"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

const base =
  "group inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-line bg-card text-ink shadow-[var(--shadow-hard-sm)] transition-[transform,box-shadow] duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_var(--line)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // The resolved theme is only known on the client; render a neutral
  // placeholder until mount to avoid a hydration mismatch.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <button type="button" aria-label="Toggle theme" className={base}>
        <Sun size={17} />
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light" : "Switch to dark"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={base}
    >
      {isDark ? (
        <Sun size={17} className="transition-transform duration-300 group-hover:rotate-45" />
      ) : (
        <Moon size={17} className="transition-transform duration-300 group-hover:-rotate-12" />
      )}
    </button>
  );
}
