# Graph Report - sefayet-portfolio  (2026-12-05)

## Corpus Check
- 84 files · ~1,493,793 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 524 nodes · 822 edges · 34 communities (30 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `087b3287`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]

## God Nodes (most connected - your core abstractions)
1. `useOS()` - 21 edges
2. `compilerOptions` - 17 edges
3. `Sefayet Portfolio (Next.js + MongoDB + AI Recruiter Assistant)` - 16 edges
4. `Spatial Dossier Portfolio Redesign Implementation Plan` - 15 edges
5. `Reveal()` - 14 edges
6. `Available Skills & Agents` - 13 edges
7. `Codex Portfolio Redesign Handoff` - 13 edges
8. `Profile` - 11 edges
9. `Portfolio Redesign Progress Tracker` - 11 edges
10. `Portfolio Frontend + Fun Site Redesign — Design` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Finder()` --calls--> `useOS()`  [EXTRACTED]
  src/components/os/apps/Finder.tsx → src/components/os/OSContext.tsx
- `About()` --calls--> `useOS()`  [EXTRACTED]
  src/components/os/apps/Misc.tsx → src/components/os/OSContext.tsx
- `Settings()` --calls--> `useOS()`  [EXTRACTED]
  src/components/os/apps/Misc.tsx → src/components/os/OSContext.tsx
- `Terminal()` --calls--> `useOS()`  [EXTRACTED]
  src/components/os/apps/Terminal.tsx → src/components/os/OSContext.tsx
- `Shell()` --calls--> `useOS()`  [EXTRACTED]
  src/components/os/SefOS.tsx → src/components/os/OSContext.tsx

## Import Cycles
- 1-file cycle: `src/lib/ai/groq.ts -> src/lib/ai/groq.ts`
- 1-file cycle: `src/lib/motion/lenis.ts -> src/lib/motion/lenis.ts`

## Communities (34 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.21
Nodes (10): Achievements(), rankLabel(), Award, awards, CpProfile, cpProfiles, data, LinkItem (+2 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (45): FAVOURITES, Finder(), About(), Browser(), Resume(), Settings(), VideoPlayer(), Photos() (+37 more)

### Community 2 - "Community 2"
Cohesion: 0.08
Nodes (39): metadata, AppContent(), BootScreen(), Desktop(), Pos, Dock(), APP_TILES, AppTile() (+31 more)

### Community 3 - "Community 3"
Cohesion: 0.06
Nodes (32): dependencies, gsap, @higgsfield/client, @langchain/core, @langchain/groq, lucide-react, mongodb, next (+24 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (26): 2026-07-27 AI/ML Positioning Addendum, A. Full WebGL world, Approved Design Direction: Spatial Dossier, B. Restrained editorial redesign, Background, C. Spatial Dossier — selected, Codex Portfolio Redesign Handoff, Evidence-Based Audit (+18 more)

### Community 5 - "Community 5"
Cohesion: 0.10
Nodes (16): lenis, metadata, mono, sans, Header(), HeaderProps, nav, ScrollRefresher() (+8 more)

### Community 6 - "Community 6"
Cohesion: 0.15
Nodes (16): POST(), ClientMsg, POST(), groqModel(), must(), resolveGroqModel(), RETIRED_GROQ_MODELS, contextBlock() (+8 more)

### Community 7 - "Community 7"
Cohesion: 0.08
Nodes (23): Editorial Terminal Redesign — Implementation Plan, File Structure, Global Constraints, Self-Review Notes, Stage 1 — Foundation, Stage 2 — Hero, Stage 3 — Remaining sections, Stage 4 — Fun site (+15 more)

### Community 8 - "Community 8"
Cohesion: 0.09
Nodes (21): Common Troubleshooting, Contact, Create MongoDB Atlas (Free), Deploy to Vercel, Design Decisions (Why I built it this way), Hosting (Free), How to Update Content (Fast), If I Lost My PC / New Laptop Setup (Checklist) (+13 more)

### Community 9 - "Community 9"
Cohesion: 0.09
Nodes (21): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+13 more)

### Community 10 - "Community 10"
Cohesion: 0.12
Nodes (16): 10. Constraints, 1. Goal, 2. Success criteria, 3.1 Semantic color tokens, 3.2 The layer contract, 3. Architectural foundations, 4. Visual direction — Editorial Terminal, 5.1 The additive-motion rule (+8 more)

### Community 11 - "Community 11"
Cohesion: 0.12
Nodes (15): Execution Status, Global Constraints, Spatial Dossier Portfolio Redesign Implementation Plan, Task 10: Motion, accessibility, and performance review, Task 11: Final verification and local approval build, Task 12: Reconcile Git and deploy only after approval, Task 1: Protect the working tree and record the baseline, Task 2: Replace the orange terminal tokens and typography (+7 more)

### Community 12 - "Community 12"
Cohesion: 0.14
Nodes (13): 10. Tooling & harness, 11. MCP servers connected, 1. Subagents (`Agent` tool), 2. Installed plugins, 3. Superpowers skills (process — highest priority), 4. Frontend, design & motion, 5. Frameworks & languages, 6. AI / LLM (+5 more)

### Community 13 - "Community 13"
Cohesion: 0.15
Nodes (11): Commands, Content changes go in JSON, not JSX, Conventions, Deployment, Environment, Exploring the API in Swagger UI, Known rough edges, Layout (+3 more)

### Community 14 - "Community 14"
Cohesion: 0.15
Nodes (12): Accessibility and Responsive Behavior, Chosen Direction, Core Loop, `/fun`: Memory Atlas, Game Architecture, Global Portfolio Polish, Goal, Greeting: Neural Handshake (+4 more)

### Community 15 - "Community 15"
Cohesion: 0.17
Nodes (11): AI/ML Positioning and Content, Certificates, Current State, Fun Site — Memory Atlas, Known Non-Blocking Notes, Maintenance — 2026-10-16, Portfolio Redesign Progress Tracker, Research (+3 more)

### Community 16 - "Community 16"
Cohesion: 0.20
Nodes (9): Execution Status, Global Constraints, Memory Atlas and Portfolio Polish Implementation Plan, Task 1: Research Identity and Data Corrections, Task 2: Spatial Background and Greeting Handshake, Task 3: Typed Game State and Reliable Jump Physics, Task 4: Game HUD, Onboarding, and Mobile Controls, Task 5: Story Overlay and World Presentation Polish (+1 more)

### Community 17 - "Community 17"
Cohesion: 0.44
Nodes (7): POST(), assertCompleted(), ensureConfigured(), generateImage(), GenerateImageOptions, generateVideo(), GenerateVideoOptions

### Community 18 - "Community 18"
Cohesion: 0.29
Nodes (6): Files, Higgsfield AI — media generation, Notes, Setup, Use from server code (recommended), Use via the API route

### Community 19 - "Community 19"
Cohesion: 0.23
Nodes (7): metadata, ResearchField(), Footer(), socials, Publications(), Profile, publications

### Community 28 - "Community 28"
Cohesion: 0.22
Nodes (5): ICONS, ROWS, Toolbox(), Work(), skills

### Community 29 - "Community 29"
Cohesion: 0.19
Nodes (11): Reveal(), Certificates(), PaperCard(), Research(), statusLabel(), statusTone(), SectionHead(), SectionHeadProps (+3 more)

### Community 30 - "Community 30"
Cohesion: 0.31
Nodes (7): BaseProps, Line(), Rise(), ScaleIn(), ScrubText(), useGsap(), About()

### Community 31 - "Community 31"
Cohesion: 0.16
Nodes (14): buildWorld(), CAPTION, drawMotif(), Edge, frac(), KINDS, Motif, MotifKind (+6 more)

### Community 33 - "Community 33"
Cohesion: 0.16
Nodes (6): Hero(), LINES, NAME_SPARKLES, Sparkles(), SparkleSpec, boldSegments()

### Community 34 - "Community 34"
Cohesion: 0.23
Nodes (12): Education(), gradeOf(), StudyCard(), CaseCard(), Experience(), initials(), Logo(), Entry (+4 more)

## Knowledge Gaps
- **250 isolated node(s):** `eslintConfig`, `nextConfig`, `name`, `version`, `private` (+245 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `Community 3` to `Community 5`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Why does `lenis` connect `Community 5` to `Community 3`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Why does `Profile` connect `Community 19` to `Community 0`, `Community 1`, `Community 33`, `Community 28`, `Community 30`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **What connects `eslintConfig`, `nextConfig`, `name` to the rest of the system?**
  _250 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.061016949152542375 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.07547169811320754 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._