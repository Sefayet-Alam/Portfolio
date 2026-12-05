import os from "@/content/os.json";
import { awards, ordinal, profile, projects, publications, work } from "@/lib/content";
import { displayPath, joinPath, resolvePath, type FsNode } from "./fs";

/*
 * SefOS shell. Pure command interpreter: takes a line plus a context object
 * of side effects (open windows, change wallpaper/theme) and returns output.
 */

export type Tone = "out" | "err" | "accent" | "muted";
export type Line = { text: string; tone?: Tone };

export type ShellCtx = {
  cwd: string;
  setCwd: (path: string) => void;
  history: string[];
  openPath: (path: string) => boolean;
  launch: (id: string) => void;
  wallpaperId: string;
  setWallpaper: (id: string) => void;
  setTheme: (theme: "light" | "dark") => void;
  clear: () => void;
  close: () => void;
};

const HELP: [usage: string, desc: string][] = [
  ["help", "list commands"],
  ["ls [path]", "list a folder"],
  ["cd <path>", "change folder"],
  ["pwd", "current folder"],
  ["cat <file>", "print a file"],
  ["open <app|path>", "open an app or file"],
  ["whoami", "who is this"],
  ["about", "short bio"],
  ["projects", "list projects"],
  ["experience", "list roles"],
  ["research", "list papers"],
  ["achievements", "list contest results"],
  ["wallpaper list", "show wallpapers"],
  ["wallpaper next|<id>", "change wallpaper"],
  ["theme light|dark", "switch theme"],
  ["history", "past commands"],
  ["echo <text>", "print text"],
  ["date", "today's date"],
  ["clear", "clear the screen"],
  ["exit", "close this window"],
];

/** Command names, for Tab completion. */
export const COMMANDS = [...new Set(HELP.map(([usage]) => usage.split(" ")[0]))];

const APP_ALIASES: Record<string, string> = {
  finder: "finder",
  projects: "projects",
  experience: "experience",
  research: "research",
  achievements: "achievements",
  gallery: "gallery",
  photos: "photos",
  terminal: "terminal",
  browser: "safari",
  safari: "safari",
  portfolio: "safari",
  settings: "settings",
  resume: "resume",
  cv: "resume",
  about: "about",
};

const out = (text: string, tone: Tone = "out"): Line => ({ text, tone });

function list(node: FsNode): Line[] {
  if (node.type !== "dir") return [out(node.name)];
  if (!node.children.length) return [out("(empty)", "muted")];
  return node.children.map((child) => out(child.type === "dir" ? `${child.name}/` : child.name, child.type === "dir" ? "accent" : "out"));
}

/** Tab completion over command names (first word) or paths (later words). */
export function complete(input: string, cwd: string): string {
  const parts = input.split(/\s+/);
  if (parts.length === 1) {
    const hits = COMMANDS.filter((c) => c.startsWith(parts[0]));
    return hits.length === 1 ? `${hits[0]} ` : input;
  }
  const last = parts[parts.length - 1];
  const slash = last.lastIndexOf("/");
  const dirPart = slash >= 0 ? last.slice(0, slash + 1) : "";
  const stem = (slash >= 0 ? last.slice(slash + 1) : last).toLowerCase();
  const dir = resolvePath(joinPath(cwd, dirPart || "."));
  if (!dir || dir.type !== "dir") return input;
  const names = [...dir.children.map((c) => (c.type === "dir" ? `${c.name}/` : c.name))];
  if (parts[0] === "open") names.push(...Object.keys(APP_ALIASES));
  const hits = names.filter((n) => n.toLowerCase().startsWith(stem));
  if (hits.length !== 1) return input;
  parts[parts.length - 1] = dirPart + hits[0];
  return parts.join(" ");
}

export function run(line: string, ctx: ShellCtx): Line[] {
  const trimmed = line.trim();
  if (!trimmed) return [];
  const [cmd, ...args] = trimmed.split(/\s+/);
  const arg = args.join(" ");

  switch (cmd.toLowerCase()) {
    case "help":
      return [
        out("SefOS shell. Commands:", "muted"),
        ...HELP.map(([usage, desc]) => out(`  ${usage.padEnd(20)} ${desc}`)),
        out("Tab completes, ↑/↓ walks history.", "muted"),
      ];
    case "ls": {
      const node = resolvePath(joinPath(ctx.cwd, arg || "."));
      return node ? list(node) : [out(`ls: ${arg}: no such file or folder`, "err")];
    }
    case "cd": {
      const target = joinPath(ctx.cwd, arg || "~");
      const node = resolvePath(target);
      if (!node) return [out(`cd: ${arg}: no such folder`, "err")];
      if (node.type !== "dir") return [out(`cd: ${arg}: not a folder`, "err")];
      ctx.setCwd(node.path);
      return [];
    }
    case "pwd":
      return [out(displayPath(ctx.cwd))];
    case "cat": {
      if (!arg) return [out("usage: cat <file>", "err")];
      const node = resolvePath(joinPath(ctx.cwd, arg));
      if (!node) return [out(`cat: ${arg}: no such file`, "err")];
      if (node.type === "dir") return [out(`cat: ${arg}: is a folder`, "err")];
      return node.text.split("\n").map((t) => out(t));
    }
    case "open": {
      if (!arg) return [out("usage: open <app|path>   e.g. open gallery, open Projects/AgriSense", "err")];
      const alias = APP_ALIASES[arg.toLowerCase()];
      if (alias) {
        ctx.launch(alias);
        return [out(`opening ${arg}…`, "muted")];
      }
      const ok = ctx.openPath(joinPath(ctx.cwd, arg));
      return ok ? [out(`opening ${arg}…`, "muted")] : [out(`open: ${arg}: not found`, "err")];
    }
    case "whoami":
      return [out(`${profile.name}`, "accent"), out(`${profile.title} · ${profile.location}`)];
    case "about":
      return (profile.about ?? []).flatMap((p, i) => (i ? [out(""), out(p)] : [out(p)]));
    case "projects":
      return projects.map((p) => out(`- ${p.name.replace(/-/g, " ")}  ${p.kind ? `(${p.kind})` : ""}`));
    case "experience":
      return work.map((w) => out(`- ${w.title} · ${w.org} · ${w.date}`));
    case "research":
      return publications.map((p) => out(`- [${p.status}] ${p.title}`));
    case "achievements":
      return awards
        .filter((a) => a.contest)
        .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || (b.month ?? 0) - (a.month ?? 0))
        .map((a) =>
          out(`- ${a.year}  ${(typeof a.rank === "number" ? ordinal(a.rank) : (a.rank ?? "")).padEnd(7)} ${a.contest}${a.field ? ` (of ${a.field}${a.fieldExact ? "" : "+"})` : ""}`),
        );
    case "wallpaper": {
      const ids = os.wallpapers.map((w) => w.id);
      if (!arg || arg === "list") {
        return [
          ...os.wallpapers.map((w) => out(`${w.id === ctx.wallpaperId ? "*" : " "} ${w.id.padEnd(12)} ${w.name}`, w.id === ctx.wallpaperId ? "accent" : "out")),
          out("usage: wallpaper next | wallpaper <id>", "muted"),
        ];
      }
      const next = arg === "next" ? ids[(ids.indexOf(ctx.wallpaperId) + 1) % ids.length] : ids.find((id) => id === arg.toLowerCase());
      if (!next) return [out(`wallpaper: unknown "${arg}". Try: wallpaper list`, "err")];
      ctx.setWallpaper(next);
      return [out(`wallpaper set to ${os.wallpapers.find((w) => w.id === next)!.name}`, "accent")];
    }
    case "theme":
      if (arg !== "light" && arg !== "dark") return [out("usage: theme light|dark", "err")];
      ctx.setTheme(arg);
      return [out(`theme: ${arg}`, "accent")];
    case "history":
      return ctx.history.map((h, i) => out(`${String(i + 1).padStart(4)}  ${h}`));
    case "echo":
      return [out(arg)];
    case "date":
      return [out(new Date().toString())];
    case "clear":
      ctx.clear();
      return [];
    case "exit":
      ctx.close();
      return [];
    case "sudo":
      return [out("Nice try. This incident will be reported to the RAPL seniors.", "err")];
    case "rm":
      return [out("rm: read-only filesystem. The portfolio stays.", "err")];
    default:
      return [out(`${cmd}: command not found. Type 'help'.`, "err")];
  }
}
