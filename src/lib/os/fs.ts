import world from "@/content/fun.world.json";
import {
  certifications,
  profile,
  projects,
  publications,
  splitOrg,
  studies,
  work,
  type Entry,
  type Project,
  type Publication,
} from "@/lib/content";

/*
 * SefOS virtual filesystem. Built once from the portfolio content so Finder,
 * Photos and the Terminal all browse the same tree.
 */

export type Photo = {
  src: string;
  album: string;
  title: string;
  subtitle?: string;
  body: string[];
};

export type FileKind = "doc" | "video" | "link" | "image" | "pdf" | "app" | "paper";

export type FsNode =
  | { type: "dir"; name: string; path: string; children: FsNode[]; icon?: string }
  | {
      type: "file";
      name: string;
      path: string;
      kind: FileKind;
      // What the file opens: document text, a URL, an app id, a photo...
      doc?: DocPayload;
      url?: string;
      app?: string;
      photo?: Photo;
      text: string; // plain text for `cat` and Quick Look
    };

export type DocPayload = {
  heading: string;
  subheading?: string;
  meta?: string;
  logo?: string;
  bullets?: string[];
  paragraphs?: string[];
  links?: { label: string; url: string }[];
  image?: string;
};

const slug = (value: string) =>
  value
    .replace(/\(.*?\)/g, "")
    .trim()
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function file(
  parent: string,
  name: string,
  kind: FileKind,
  extra: Omit<Extract<FsNode, { type: "file" }>, "type" | "name" | "path" | "kind">,
): FsNode {
  return { type: "file", name, path: `${parent}/${name}`, kind, ...extra };
}

function dir(parent: string, name: string, children: (path: string) => FsNode[], icon?: string): FsNode {
  const path = parent === "" ? `/${name}` : `${parent}/${name}`;
  return { type: "dir", name, path, children: children(path), icon };
}

function entryText(entry: Entry) {
  return [entry.title, entry.org, entry.date, "", ...(entry.bullets ?? []).map((b) => `- ${b}`)].join("\n");
}

function projectFiles(project: Project, path: string): FsNode[] {
  const readme: DocPayload = {
    heading: project.name.replace(/-/g, " "),
    subheading: project.pitch,
    meta: [project.year, project.kind].filter(Boolean).join(" · "),
    bullets: project.bullets,
    paragraphs: [`Stack: ${project.stack.join(", ")}`],
    image: project.poster ?? project.image,
    links: [
      ...(project.live ? [{ label: "Open live", url: project.live }] : []),
      ...(project.repo ? [{ label: "Source code", url: project.repo }] : []),
    ],
  };
  const nodes: FsNode[] = [
    file(path, "README.md", "doc", {
      doc: readme,
      text: [readme.heading, readme.subheading ?? "", "", ...project.bullets.map((b) => `- ${b}`), "", `Stack: ${project.stack.join(", ")}`].join("\n"),
    }),
  ];
  if (project.video) {
    nodes.push(file(path, "demo.mp4", "video", { url: project.video, text: `Demo video: ${project.video}` }));
  }
  if (project.repo) nodes.push(file(path, "source.webloc", "link", { url: project.repo, text: project.repo }));
  if (project.live) nodes.push(file(path, "live.webloc", "link", { url: project.live, text: project.live }));
  return nodes;
}

function paperDoc(paper: Publication): DocPayload {
  return {
    heading: paper.title,
    subheading: paper.org,
    meta: `${paper.status ?? ""} · ${paper.date}`,
    bullets: paper.bullets,
    image: paper.media?.src,
    links: [{ label: "Research page", url: "/publication" }],
  };
}

type WorldStop = { title: string; subtitle?: string; body: string[]; images: string[] };
type WorldHood = { id: string; name: string; stops: WorldStop[] };

const ALBUM_NAMES: Record<string, string> = {
  nb1: "Roots",
  nb2: "RUET & RAPL",
  nb3: "Work & Projects",
  nb4: "What's Next",
};

export const albums: { id: string; name: string; photos: Photo[] }[] = [
  {
    id: "recent",
    name: "Recent",
    photos: [
      {
        src: "/images/portrait.jpg",
        album: "Recent",
        title: "Corridor",
        subtitle: "2026",
        body: ["The photo on the front page of the portfolio."],
      },
      {
        src: "/images/unknowns_pic.jpg",
        album: "Recent",
        title: "Team UNKNOWNS",
        subtitle: "Building AgriSense",
        body: ["With the team behind AgriSense, the multi-agent crop-planning system."],
      },
      {
        src: "/images/pfp2.jpg",
        album: "Recent",
        title: "Campus day",
        subtitle: "CSE'20 · RUET",
        body: ["A day on campus with the CSE'20 batch."],
      },
    ],
  },
  ...(world.neighborhoods as WorldHood[]).map((hood) => {
    const name = ALBUM_NAMES[hood.id] ?? hood.name;
    return {
      id: hood.id,
      name,
      photos: hood.stops.flatMap((stop) =>
        stop.images.map((src) => ({
          src,
          album: name,
          title: stop.title,
          subtitle: stop.subtitle,
          body: stop.body,
        })),
      ),
    };
  }),
];

function buildTree(): FsNode {
  const root: FsNode = {
    type: "dir",
    name: "~",
    path: "",
    children: [
      dir("", "Projects", (path) =>
        projects.map((project) => dir(path, slug(project.name), (p) => projectFiles(project, p), "project")),
      ),
      dir("", "Experience", (path) =>
        [...work, ...studies].map((entry) => {
          const { org } = splitOrg(entry.org);
          const name = `${slug(org)}.md`;
          return file(path, name, "doc", {
            doc: {
              heading: entry.title,
              subheading: entry.org,
              meta: entry.date,
              logo: entry.logo,
              bullets: entry.bullets,
            },
            text: entryText(entry),
          });
        }),
      ),
      dir("", "Research", (path) =>
        publications.map((paper) =>
          file(path, `${slug(paper.title.split(":")[0]).slice(0, 40)}.paper`, "paper", {
            doc: paperDoc(paper),
            text: [paper.title, paper.org, `${paper.status} · ${paper.date}`, "", ...(paper.bullets ?? []).map((b) => `- ${b}`)].join("\n"),
          }),
        ),
      ),
      dir("", "Gallery", (path) =>
        albums.map((album) =>
          dir(path, slug(album.name), (p) =>
            album.photos.map((photo, index) =>
              file(p, `${String(index + 1).padStart(2, "0")}-${slug(photo.title).toLowerCase()}.jpg`, "image", {
                photo,
                text: `${photo.title}${photo.subtitle ? ` (${photo.subtitle})` : ""}\n${photo.body.join(" ")}`,
              }),
            ),
          ),
        ),
      ),
      dir("", "Documents", (path) => [
        file(path, "Resume.pdf", "pdf", { url: profile.links.resume, text: "Résumé PDF. Try: open resume" }),
        file(path, "About.txt", "doc", {
          doc: {
            heading: profile.name,
            subheading: profile.title,
            meta: profile.location,
            paragraphs: profile.about,
            links: [
              { label: "Email", url: `mailto:${profile.email}` },
              { label: "GitHub", url: profile.links.github },
              { label: "LinkedIn", url: profile.links.linkedin },
            ],
          },
          text: [profile.name, profile.title, profile.location, "", ...(profile.about ?? [])].join("\n"),
        }),
        file(path, "Certificates.txt", "doc", {
          doc: {
            heading: "Certificates",
            bullets: certifications.map((c) => `${c.name} (${c.issuer}${c.issued ? `, ${c.issued}` : ""})`),
          },
          text: certifications.map((c) => `- ${c.name} (${c.issuer})`).join("\n"),
        }),
      ]),
    ],
  };
  return root;
}

export const fsRoot = buildTree();

/** Resolve "/Projects/Codebook-App" style paths (case-insensitive). */
export function resolvePath(path: string): FsNode | null {
  const parts = path.split("/").filter(Boolean);
  let node: FsNode = fsRoot;
  for (const part of parts) {
    if (node.type !== "dir") return null;
    const next: FsNode | undefined = node.children.find((child) => child.name.toLowerCase() === part.toLowerCase());
    if (!next) return null;
    node = next;
  }
  return node;
}

/** Normalises a path relative to cwd, handling ~, . and .. */
export function joinPath(cwd: string, input: string) {
  if (!input || input === "~") return "";
  const base = input.startsWith("/") || input.startsWith("~") ? [] : cwd.split("/").filter(Boolean);
  for (const part of input.replace(/^~\/?/, "").split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") base.pop();
    else base.push(part);
  }
  return base.length ? `/${base.join("/")}` : "";
}

export function displayPath(path: string) {
  return path ? `~${path}` : "~";
}
