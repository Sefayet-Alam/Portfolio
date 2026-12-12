# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

`sefayet-portfolio` — a recruiter-first personal portfolio for Khandoker Sefayet Alam.
Live at **https://sefayet-alam.vercel.app/** (Vercel, auto-deploys from `main`).

Three surfaces in one Next.js app:

1. **`/`** — the portfolio itself, in this order: Hero, About, Experience,
   Education, Achievements, Research, Work (projects), Toolbox (skills),
   Certificates, Contact footer.
2. **`/fun`** — **SefOS**, a small general-macOS-style desktop: menu bar, desktop icons,
   draggable/resizable windows, dock, Finder, Photos (gallery of life stories),
   a working Terminal, a video player for project demos, and wallpaper switching.
   Menu bar extras are live: battery (Battery Status API, Chromium only; others show a
   note), Wi-Fi (`navigator.onLine` + Network Information API; the toggle is cosmetic),
   and **Spotlight** (`Spotlight.tsx`: ⌘K / Ctrl+K / ⌘Space or the magnifier, or
   `window.dispatchEvent(new Event("sefos:spotlight"))`) searching apps, every node of
   the virtual FS, actions (theme, wallpapers, restart, back to main page) and simple
   arithmetic. The SA menu ends with "Back to the Main Page".
   (It replaced the old canvas village in Dec 2026; the village is in git history.)
3. **"Sef-AI-yet"** — a floating chat widget backed by RAG over a MongoDB knowledge base.
   Launcher is a gold "Ask my AI" pill with a pulsing ring (no header button: the
   header keeps the SefOS link, theme toggle and résumé). Anything can open it with
   `window.dispatchEvent(new Event("open-chat"))`.

Design intent: a recruiter should get the picture in 10–20 seconds. Keep the main
site professional, minimal and fast: show impact (ranks, metrics, statuses) instead of
long prose. Keep the playful, innovative parts confined to `/fun`.

Design system ("Ivory & Gold", Dec 2026; replaced "Paper & Red" at the owner's request —
red/brutalist read as too common): white/ivory paper with a fixed warm gold aura
(`.gold-aura`) and the canvas `ResearchField` (gold neural mesh with pulsing signals,
plus animated ML "paper figures" in the margins). Geist + Geist Mono.
Cards/buttons keep the old class names (`.hard-card`, `.hard-btn`, `.hard-btn-accent`,
`.kicker` in `globals.css`, inside `@layer components` so Tailwind utilities such as
`hidden`/`px-*` can override them) but are now hairline gold borders + soft warm shadows +
a gold top sheen. Gold usage: `bg-accent`/`.bg-gold` (gradient) for fills with
`--accent-ink` dark text on top; `text-gold` (`--accent-text`, AA on white) for small
gold text — never `text-accent` for small text on white (fails contrast);
`.text-gold-grad` (shimmer) only for large decorative text; `<Sparkles>`
(`components/ui/Sparkles.tsx`, fixed positions, CSS twinkle) used sparingly (hero
name, achievement highlights, and three slow glints on every section heading via
`headingSparkles(seed)` in SectionHead, the About lead and the Contact heading; the owner
wants them on every section but professional, so do not add more). Light theme is the default; dark ("noir", warm black
+ gold) via the toggle. Tokens live at the top of `globals.css` (`--paper`,
`--paper-2`, `--card`, `--ink`, `--muted`, `--line`, `--accent`, `--accent-text`,
`--accent-ink`, `--gold-1..3`, `--gold-grad`); older token names (`surface`, `raised`,
`rule`, `signal`) are kept as aliases. No meta labels like "SECTION 01", no emoji, no AI-generated
images.

## Commands

```bash
npm run dev      # next dev — http://localhost:3000
npm run build    # next build
npm start        # next start
npm run lint     # eslint (flat config, eslint-config-next)
```

There is no test suite. Verification = `npm run build` + `npm run lint` + clicking through.

## Stack

- **Next.js 16 App Router**, React 19, React Compiler enabled (`reactCompiler: true` in `next.config.ts`, `babel-plugin-react-compiler`)
- **TypeScript strict**, path aliases `@/*` → `src/*` and `@components/*` → `src/components/*`
- **Tailwind CSS v4** via `@tailwindcss/postcss` (note: both `tailwind.config.ts` and `tailwind.config.mjs` exist — v4 is CSS-first, so config files carry little weight; styling lives in `src/app/globals.css`)
- **next-themes** for dark/light (`attribute="class"`, `defaultTheme="light"`, `enableSystem={false}`)
- **GSAP + ScrollTrigger** for scroll motion, **Lenis** for smooth scroll (skipped on `/fun` and under reduced motion)
- **MongoDB** (`mongodb` driver, no ODM) — knowledge base only, not a general data store
- **LangChain + Groq** (`@langchain/core`, `@langchain/groq`) for the chat assistant
- **@higgsfield/client** for AI image/video generation (uncommitted work-in-progress; see `HIGGSFIELD.md`)

## Layout

```
src/
  app/
    layout.tsx          fonts, ThemeProvider, SmoothScroll, ScrollRefresher, ChatWidgetGate
    page.tsx            home — ResearchField + Header + sections + Footer
    fun/page.tsx        SefOS (no header, no chat widget, no Lenis)
    publication/page.tsx  full research notebook (all papers + figures)
    api/
      chat/route.ts     POST — retrieve KB chunks, call Groq, return reply
      admin/route.ts    POST — reseed kb_chunks from portfolio.seed.json (token-gated in prod)
      media/route.ts    POST — Higgsfield image/video generation (UNCOMMITTED, unguarded)
  components/
    background/         ResearchField (gold aura div + one fixed canvas: a seeded neural mesh
                        over the whole page with signals pulsing along edges and twinkling
                        nodes, faded behind the reading column; on wide screens, small
                        animated "paper figures" with Fig. n captions in the margins —
                        forward pass, attention heatmap, embedding clusters, 3×3 conv,
                        train/val loss with early stopping. ~30 fps, paused when the tab
                        is hidden, a still frame under reduced motion).
                        Rendered by the pages that want it, NOT the root layout
                        (rendering it in the layout caused a hydration mismatch on /fun).
    layout/             Header (active link from scroll position), Footer (#contact)
    motion/             primitives.tsx (Reveal, Rise/Line, ScrubText, ScaleIn — GSAP,
                        all no-ops under reduced motion), SmoothScroll, ScrollRefresher
    sections/           Hero (name + whoami.ts code card), About, Experience (sticky
                        index + CaseCard), Education, Achievements (CP ratings, featured
                        ranks, full standings table), Research (paper cards with results
                        and figures), Work (alternating rows, VideoFacade), Toolbox,
                        Certificates (images + lightbox), Publications (/publication)
    ui/                 ChatWidget, ChatWidgetGate, ThemeToggle, SectionHead, VideoFacade
    os/                 SefOS: SefOS (root; desktop vs mobile springboard), OSContext
                        (window state, launchers, wallpaper), Window, MenuBar, Desktop,
                        Dock, BootScreen, AppContent, icons, apps/{Finder, Preview,
                        Photos, Terminal, Misc (VideoPlayer, Browser, Resume, About, Settings)}
  content/
    portfolio.seed.json   SOURCE OF TRUTH for all site content
    fun.world.json        life stories (neighborhoods[].stops[]) — feeds the SefOS Photos app
    os.json               SefOS config only: wallpapers, desktop icons, dock order
    kb_chunks.seed.json
  lib/
    content.ts  typed view of portfolio.seed.json + helpers (splitOrg, youtubeId, boldSegments…)
    motion/     lenis.ts (startLenis, scrollToId)
    os/         fs.ts (virtual file tree built from the content JSON), windows.ts
                (window-manager reducer), terminal.ts (shell commands + Tab completion)
    ai/       groq.ts (model factory), retrieve.ts (Mongo $text search), prompt.ts, seed.ts
    db/       mongo.ts (globalThis-cached client), collections.ts (kb_chunks + index setup)
    media/    higgsfield.ts (server-only, UNCOMMITTED)
    utils/    rateLimit.ts, env.ts — both currently EMPTY files
public/
  projects/ certs/ logos/ images/ research/ Screenshots/ fun/stories/ os/wallpapers/ resume.pdf
```

## Content changes go in JSON, not JSX

`src/content/portfolio.seed.json` drives the whole home page. To add a project,
certificate, achievement, or change contact details, edit that file and drop the
image in the matching `public/` folder. Do not hardcode content into components.

Its top-level keys: `profile`, `highlights` (achievements + publications),
`projects`, `skills`, `experience` (work + studies), `achievements`, `certifications`.

Experience / Education specifics:
- `experience.work` renders in the **Experience** section (`#experience`), most recent
  first. The "Current" badge is derived from `"Present"` in the entry's `date`.
- `experience.studies` renders in `Education.tsx` (`#education`).
  It stays under `experience.studies` on purpose: `src/lib/ai/seed.ts` reads that
  path to build the chat KB. Current entries: RUET B.Sc. CSE, New Govt. Degree
  College (HSC), Govt. Laboratory High School (SSC).
- `logo` may be `""`; the card then shows the org's initials instead of an image.
  Logos live in `public/logos/`.
- The résumé is `public/resume.pdf` (linked via `profile.links.resume`). It is the
  source for experience/education content — update the PDF and the JSON together.

Research (`highlights.publications`) renders in the Research section (every paper
gets an equal card) and on `/publication`. Optional per-entry fields: `status` (badge, e.g. "Submitted",
shown as "Under review"), `kind` (kicker), `media` (`{src, label, caption, credit?, creditUrl?}`,
the main figure), `results` (`[{value, label}]` headline metrics) and `figures`
(`[{src, caption, credit}]`, extra figures shown on `/publication`). Figures were
extracted from the owner's own manuscripts (`public/research/*.pdf|docx`), which are
git-ignored and must stay off the public site until published. Every number in
`results`/`bullets` must come from those manuscripts.
Never present a submission as accepted/published until it is. MAGE-SBF is
**accepted at ICCIT 2026** (29th ICCIT, IEEE Bangladesh Section, 18–20 Dec 2026,
Cox's Bazar), confirmed by the owner in Nov 2026. Do not call it "published" or
add an IEEE Xplore link until the proceedings are out. The IEEE Access manuscript
is still under review (thesis: Bengali sarcasm cross-corpus transfer). The third
paper, BanglaCyberBench, is in preparation. It is currently hidden with `"hidden": true` (work entries in `experience.work` support the same flag; the SRBD internship is hidden that way)
(filtered in `content.ts` and the KB seeder; remove the flag to show it again). MAGE-SBF's accepted version uses CLIP
**ViT-B/32** (not ViT-L/14).

Achievements (`highlights.achievements`) entries carry `contest`, `year`, `rank`
(number or "Top 20"), `field`, `team`, `category`, `featured`, and optional `month`
(1-12, only when verified; shown as "Dec 2025") and `fieldExact` (no "+" after the
field size); the percentile is computed from rank/field (`topPercent` in `content.ts`).
The full standings table (`StandingsTable.tsx`, client) has Year / Category / Format
dropdowns on the same line as its heading (owner wants it simple: no chip rows); options
show live counts and ones that would return nothing are disabled. Judge ratings live in
`highlights.cpProfiles`. Certificates (`certifications[]`) need an `image` in
`public/certs/` to show a picture.

Profile copy for the hero/about lives in `profile.statement` (supports `**bold**`),
`profile.about[]`, `profile.stats[]` and `profile.portrait` (`public/images/portrait.jpg`,
cropped from `defense_pic.jpg` to remove an "AI-generated" watermark — keep the
uncropped original out of git). Projects take optional `kind`, `year`, `pitch`,
`poster`, `photo` fields for the Work rows.

Navbar (`Header.tsx`, `nav` array, full nav at `xl`, menu sheet below): About,
Experience, Education, Achievements, Research, Projects, Certificates, Contact → ids
`about`, `experience`, `education`, `achievements`, `research`, `projects`,
`certificates`, `contact`. Each `id` must match a
section `id`. Kickers are plain words (no numbering).

SefOS content: Finder's tree is generated by `src/lib/os/fs.ts` from
`portfolio.seed.json` (Projects/<name>/README.md + demo.mp4 + links, Experience/*.md,
Achievements/ (Ratings.md + one YYYY-<contest>.md per result), Research/*.paper,
Documents/) and `fun.world.json` (Gallery albums: Roots, RUET &
RAPL, Work & Projects, What's Next, plus a "Recent" album defined in `fs.ts`). So
content edits flow into the desktop automatically. Wallpapers are in `os.json` +
`public/os/wallpapers/` (four abstract gradient SVGs: Horizon (default), Dusk,
Lagoon, Graphite, plus two of the owner's photos); the
choice is saved in `localStorage["sefos:wallpaper"]`. `fun.world.json` still has
village-only keys (`npcs`, `size`, `playerSpawn`) that nothing reads now.

## The AI assistant

Flow: `ChatWidget` → `POST /api/chat` → `retrieveKb()` runs a MongoDB `$text`
search over `kb_chunks` (top 6) → chunks are injected as a system message
alongside `systemPrompt()` → Groq (`GROQ_MODEL`, default `openai/gpt-oss-20b`,
temp 0.2) → reply string. Last 10 messages only, for cost.

- Retrieval is **keyword text search, not embeddings**. No vector store.
- `kb_chunks` documents are upserted by key from `portfolio.seed.json` via
  `seedKbFromPortfolio()` — so updating the portfolio JSON and then calling
  `POST /api/admin` keeps the assistant in sync. That is the intended workflow.
  The seeder also deletes its own orphaned chunks (`source: "portfolio.seed.json"`
  whose key is no longer generated; keys embed titles, so renames orphan them).
  Hand-imported chunks (`source: "manual_kb_import"`, from `kb_chunks.seed.json`:
  salary, FAQ, answer-style policy) are never pruned; edit those in Atlas.
- `src/lib/ai/prompt.ts` deliberately forbids Markdown in answers (plain `-` bullets)
  and mandates a phone/email fallback when the KB has no answer. Keep both rules
  if you touch the prompt.
- Indexes (`key` unique, plus the compound text index) are created lazily on first
  `getCollections()` call, guarded by an in-process `indexed` flag.

### Exploring the API in Swagger UI

There is no OpenAPI spec or Swagger route in the repo. For ad-hoc testing, a
throwaway Swagger UI was run outside the repo: a hand-written `openapi.json`
covering `POST /api/chat`, `/api/admin`, `/api/media`, plus a tiny Node server
on `:4000` that serves the UI and proxies `/api/*` to `TARGET` (default
`http://localhost:3000`) so there are no CORS issues. Recreate it the same way if
needed; don't add it to the app. Never "Try it out" on `/api/media` casually — it
spends paid credits. Running `/api/admin` writes to whatever DB `MONGODB_URI`
points at (may be the production Atlas DB).

## Environment

`.env.local` (git-ignored; `.env.example` is empty):

| Var | Purpose |
| --- | --- |
| `MONGODB_URI` | local `mongodb://127.0.0.1:27017/sefayet_portfolio` or an Atlas SRV string |
| `MONGODB_DB` | optional, defaults to `sefayet_portfolio` |
| `GROQ_API_KEY` | required by `/api/chat` |
| `GROQ_MODEL` | optional, defaults to `openai/gpt-oss-20b` |
| `ADMIN_TOKEN` | `x-admin-token` header for `/api/admin` — enforced **only in production** |
| `HIGGSFIELD_CREDENTIALS` | `KEY_ID:KEY_SECRET`, server-only, for `/api/media` |

`src/lib/db/mongo.ts` throws at module load if `MONGODB_URI` is missing, so any
route importing it fails hard without env. Vercel env changes need a redeploy.

## Conventions

- Server-first: components are RSC unless they need state/effects/browser APIs.
  `"use client"` is on the chat widget, ThemeToggle, Header, ResearchField, Certificates, StandingsTable, the
  motion primitives, Experience/Research (scroll-linked), VideoFacade,
  `providers.tsx`, and everything under `os/`.
- Named exports for components (`export function Hero`); default exports only where
  Next requires them (pages).
- SefOS looks like a general macOS desktop, not the site's Ivory & Gold style: no
  gold borders/sheens or sparkles. The root has class `.sefos`, which re-points
  the site tokens (white surfaces, hairline borders, soft shadows, system blue
  `#0a84ff` accent, system font) plus `--os-*` vars (titlebar, sidebar, menu,
  popover, hover), with `.dark .sefos` overrides. Use `.os-btn` / `.os-btn-primary`
  for buttons inside SefOS, not `.hard-btn`. No Apple logo or Apple artwork.
- Styling is Tailwind utility classes inline. Dark mode is always `dark:` paired —
  when adding a color, add its `dark:` counterpart.
- API routes return `{ ok: true, ... }` / `{ ok: false, error }` and set
  `runtime = "nodejs"` + `dynamic = "force-dynamic"`. Follow that shape.
- `src/lib/media/higgsfield.ts` is **server-only** — it throws if `window` exists.
  Never import it from a `"use client"` file.

## Known rough edges

Do not "fix" these silently; they are noted so you recognize them, and worth
raising before changing.

- **`/api/media` is unauthenticated** and each call spends paid Higgsfield credits.
  The route's own comment flags this. It should get auth + rate limiting before
  it goes anywhere near production.
- **`src/lib/utils/rateLimit.ts` and `src/lib/utils/env.ts` are empty files**, as is
  `scripts/seed.ts` and `.env.example`.
- **`/api/admin` skips the token check outside production** — fine for local dev,
  worth knowing.
- `/api/chat` and `/api/media` have no rate limiting at all.
- `sefayet-portfolio.kb_chunks.json` sits at the repo root (a Compass export) and
  duplicates `src/content/kb_chunks.seed.json`.
- Two Tailwind config files; `providers.tsx` is defined but unused (`layout.tsx`
  instantiates `ThemeProvider` directly).
- Several `any` casts in `page.tsx`, `seed.ts`, and `retrieve.ts` around the JSON
  content and Mongo `$meta` projections.

## Deployment

Push to `main` → Vercel builds and deploys. Database is MongoDB Atlas M0.
Content updates are a JSON edit + commit; KB updates additionally need
`POST /api/admin` with the `x-admin-token` header against the deployed URL.
Until that reseed runs, Sef-AI-yet answers from the old KB (e.g. it will not
know about new roles).

Do not push without the owner's explicit go-ahead for that push — verify with
`npm run build` and `npm run dev` first.
