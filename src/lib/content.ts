import portfolio from "@/content/portfolio.seed.json";

/* Typed views over portfolio.seed.json (the single source of truth). */

export type LinkItem = { label?: string; url: string };

export type Entry = {
  logo?: string;
  title: string;
  org: string;
  date: string;
  bullets?: string[];
  links?: LinkItem[];
};

export type Publication = Entry & {
  status?: string;
  kind?: string;
  media?: { src: string; label?: string; caption?: string; tag?: string; credit?: string };
};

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
export const work = data.experience.work as Entry[];
export const studies = data.experience.studies as Entry[];
export const publications = data.highlights.publications as Publication[];
export const awards = data.highlights.achievements as Entry[];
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
