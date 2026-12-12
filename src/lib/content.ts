import portfolio from "@/content/portfolio.seed.json";

/* Typed views over portfolio.seed.json (the single source of truth). */

export type LinkItem = { label?: string; url: string };

export type Entry = {
  /** true = kept in the JSON but not shown anywhere (site, SefOS, chat KB). */
  hidden?: boolean;
  logo?: string;
  title: string;
  org: string;
  date: string;
  bullets?: string[];
  links?: LinkItem[];
};

export type Publication = Entry & {
  /** true = keep in the JSON but hide everywhere (e.g. unpublished work). */
  hidden?: boolean;
  status?: string;
  kind?: string;
  media?: {
    src: string;
    label?: string;
    caption?: string;
    tag?: string;
    credit?: string;
    creditUrl?: string;
    position?: string;
  };
  results?: { value: string; label: string }[];
  figures?: { src: string; caption?: string; credit?: string }[];
};

export type Award = Entry & {
  contest?: string;
  year?: number;
  /** 1-12, optional; shown as "Apr 2024" in the standings table. */
  month?: number;
  rank?: number | string;
  field?: number;
  /** true when `field` is an exact count (no "+" suffix). */
  fieldExact?: boolean;
  team?: string;
  category?: string;
  featured?: boolean;
};

export type CpProfile = { judge: string; value: string; label: string; handle: string; url: string };

export type Project = {
  name: string;
  image?: string;
  video?: string;
  stack: string[];
  bullets: string[];
  repo?: string;
  live?: string;
  kind?: string;
  year?: string;
  pitch?: string;
  poster?: string;
  photo?: string;
};

export type Certification = {
  name: string;
  issuer: string;
  issued?: string;
  credentialId?: string;
  image?: string;
  link?: string;
  bullets?: string[];
};

export type Profile = typeof portfolio.profile & {
  statement?: string;
  about?: string[];
  stats?: { value: string; label: string }[];
  portrait?: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const data = portfolio as any;

export const profile = data.profile as Profile;
export const work = (data.experience.work as Entry[]).filter((entry) => !entry.hidden);
export const studies = data.experience.studies as Entry[];
/** Entries with `"hidden": true` in the JSON are kept but not shown anywhere (site, SefOS, chat KB). */
export const publications = (data.highlights.publications as Publication[]).filter((paper) => !paper.hidden);
export const awards = data.highlights.achievements as Award[];
export const cpProfiles = (data.highlights.cpProfiles ?? []) as CpProfile[];
export const projects = data.projects as Project[];
export const certifications = (data.certifications ?? []) as Certification[];
export const skills = data.skills as Record<string, string[]>;

/** "Org Name · Dhaka" -> { org: "Org Name", place: "Dhaka" } */
export function splitOrg(org: string) {
  const [name, ...rest] = org.split(" · ");
  return { org: name, place: rest.join(" · ") };
}

/** Extracts a YouTube video id from watch, youtu.be and shorts URLs. */
export function youtubeId(url?: string) {
  if (!url) return null;
  const match = url.match(
    /(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}

export function youtubeThumb(url?: string) {
  const id = youtubeId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

/** Splits "plain **bold** plain" into segments for rendering emphasis. */
export function boldSegments(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part) =>
    part.startsWith("**")
      ? { text: part.slice(2, -2), bold: true }
      : { text: part, bold: false },
  );
}

/** Year label for an entry date like "Nov 2026 – Present" or "2024". */
export function yearOf(date: string) {
  const years = date.match(/\d{4}/g);
  if (!years) return date;
  return /present/i.test(date) ? `${years[0]} – now` : years[years.length - 1];
}

/** Ordinal suffix: 1 -> "1st", 22 -> "22nd". */
export function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

/** "Top 7%" style percentile when both rank and field size are numeric. */
export function topPercent(rank?: number | string, field?: number) {
  if (typeof rank === "string") rank = Number(rank.match(/Top (\d+)/)?.[1] ?? NaN);
  if (typeof rank !== "number" || Number.isNaN(rank) || !field) return null;
  const pct = (rank / field) * 100;
  return pct < 1 ? "Top 1%" : `Top ${Math.max(1, Math.round(pct))}%`;
}
