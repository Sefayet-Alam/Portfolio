"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { displayPath } from "@/lib/os/fs";
import { complete, run, type Line } from "@/lib/os/terminal";
import type { Win } from "@/lib/os/windows";
import { useOS } from "../OSContext";

type Entry = { prompt?: string; lines: Line[] };

const TONES: Record<NonNullable<Line["tone"]>, string> = {
  out: "text-[#e5e5e5]",
  err: "text-[#ff6b6b]",
  accent: "text-[#5ac8fa]",
  muted: "text-[#8e8e93]",
};

const BANNER: Line[] = [
  { text: "SefOS 1.0 — type 'help' to see what this shell can do.", tone: "muted" },
  { text: "Try: ls · cd Projects · open gallery · wallpaper next", tone: "muted" },
];

export function Terminal({ win }: { win: Win }) {
  const { openPath, launch, wallpaper, setWallpaper, dispatch } = useOS();
  const { setTheme } = useTheme();
  const [cwd, setCwd] = useState("");
  const [log, setLog] = useState<Entry[]>([{ lines: BANNER }]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [log]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const prompt = `sefayet@sefos ${displayPath(cwd)} %`;

  const submit = () => {
    const line = input;
    const nextHistory = line.trim() ? [...history, line] : history;
    let cleared = false;
    const lines = run(line, {
      cwd,
      setCwd,
      history: nextHistory,
      openPath,
      launch,
      wallpaperId: wallpaper.id,
      setWallpaper,
      setTheme,
      clear: () => {
        cleared = true;
      },
      close: () => dispatch({ type: "close", id: win.id }),
    });
    setLog((current) => (cleared ? [] : [...current, { prompt: `${prompt} ${line}`, lines }]));
    setHistory(nextHistory);
    setCursor(null);
    setInput("");
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
    } else if (event.key === "Tab") {
      event.preventDefault();
      setInput((value) => complete(value, cwd));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!history.length) return;
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setInput(history[next]);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (cursor === null) return;
      const next = cursor + 1;
      if (next >= history.length) {
        setCursor(null);
        setInput("");
      } else {
        setCursor(next);
        setInput(history[next]);
      }
    } else if (event.key === "l" && event.ctrlKey) {
      event.preventDefault();
      setLog([]);
    }
  };

  return (
    <div
      ref={scrollRef}
      onClick={() => inputRef.current?.focus()}
      className="h-full overflow-auto bg-[#1e1e1e] px-4 py-3 font-[Menlo,Monaco,ui-monospace,monospace] text-[12.5px] leading-[1.55]"
    >
      {log.map((entry, index) => (
        <div key={index}>
          {entry.prompt ? <p className="whitespace-pre-wrap break-words text-[#e5e5e5]">{entry.prompt}</p> : null}
          {entry.lines.map((line, i) => (
            <p key={i} className={`min-h-[1.6em] whitespace-pre-wrap break-words ${TONES[line.tone ?? "out"]}`}>
              {line.text}
            </p>
          ))}
        </div>
      ))}
      <label className="flex items-center gap-2 text-[#e5e5e5]">
        <span className="shrink-0">
          <span className="text-[#32d74b]">sefayet@sefos</span> {displayPath(cwd)} %
        </span>
        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Terminal input"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-[#e5e5e5] caret-[#e5e5e5] outline-none"
        />
      </label>
    </div>
  );
}
