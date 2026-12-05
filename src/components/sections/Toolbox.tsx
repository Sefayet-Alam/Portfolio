import type { IconType } from "react-icons";
import {
  SiCplusplus,
  SiDart,
  SiDjango,
  SiExpress,
  SiFastapi,
  SiFirebase,
  SiFlutter,
  SiGit,
  SiGodotengine,
  SiJavascript,
  SiLangchain,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiOpenjdk,
  SiPostgresql,
  SiPostman,
  SiPython,
  SiReact,
  SiScikitlearn,
} from "react-icons/si";
import { Reveal } from "@/components/motion/primitives";
import { SectionHead } from "@/components/ui/SectionHead";
import { skills } from "@/lib/content";

const ROWS: { key: string; label: string }[] = [
  { key: "languages", label: "Languages" },
  { key: "frameworks", label: "Frameworks" },
  { key: "ai", label: "AI / ML" },
  { key: "databases", label: "Databases" },
  { key: "tools", label: "Tools" },
  { key: "strengths", label: "Core" },
];

const ICONS: Record<string, IconType> = {
  "C/C++": SiCplusplus,
  Java: SiOpenjdk,
  Python: SiPython,
  JavaScript: SiJavascript,
  Dart: SiDart,
  React: SiReact,
  "Next.js": SiNextdotjs,
  "Express.js": SiExpress,
  FastAPI: SiFastapi,
  Django: SiDjango,
  Flutter: SiFlutter,
  LangChain: SiLangchain,
  LangGraph: SiLangchain,
  "scikit-learn": SiScikitlearn,
  "PostgreSQL + pgvector": SiPostgresql,
  MongoDB: SiMongodb,
  "Firebase (Auth/Firestore)": SiFirebase,
  MySQL: SiMysql,
  "Git/GitHub": SiGit,
  Postman: SiPostman,
  Godot: SiGodotengine,
};

function Chip({ name }: { name: string }) {
  const Icon = ICONS[name];
  return (
    <li className="inline-flex min-h-11 items-center gap-2.5 rounded-xl border-2 border-line bg-card py-1.5 pl-1.5 pr-3.5 text-[15px] font-medium text-ink transition-transform duration-200 hover:-translate-y-0.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-paper-2 text-ink">
        {Icon ? (
          <Icon size={16} aria-hidden />
        ) : (
          <span className="h-2 w-2 bg-accent" aria-hidden />
        )}
      </span>
      {name}
    </li>
  );
}

export function Toolbox() {
  const marquee = ROWS.flatMap((row) => skills[row.key] ?? []).filter(
    (name, index, all) => all.indexOf(name) === index,
  );

  return (
    <section id="skills" className="relative border-y-2 border-line bg-paper-2 pt-20 md:pt-24">
      {/* Full-bleed band: break out of the page container. */}
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHead kicker="Toolbox" title="What I build with" />

        <Reveal as="dl" className="mt-14 border-t-2 border-line" stagger={0.06}>
          {ROWS.filter((row) => skills[row.key]?.length).map((row) => (
            <div
              key={row.key}
              data-reveal
              className="grid gap-4 border-b border-rule-strong py-6 md:grid-cols-[180px_1fr] md:items-start"
            >
              <dt className="pt-3 font-mono text-xs font-medium uppercase tracking-[0.16em] text-muted">
                {row.label}
              </dt>
              <dd>
                <ul className="flex flex-wrap gap-2.5">
                  {skills[row.key].map((name) => (
                    <Chip key={name} name={name} />
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </Reveal>
      </div>

      <div
        aria-hidden
        className="marquee mt-16 flex overflow-hidden border-t-2 border-line bg-ink py-4 text-paper"
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="marquee-track flex shrink-0 items-center gap-8 pr-8">
            {marquee.map((name) => (
              <span key={`${copy}-${name}`} className="flex items-center gap-8 whitespace-nowrap text-2xl font-bold tracking-[-0.02em]">
                {name}
                <span className="h-2.5 w-2.5 bg-accent" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
