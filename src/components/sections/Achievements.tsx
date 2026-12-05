import Image from "next/image";
import { ArrowUpRight, Trophy } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";
import { SectionHead } from "@/components/ui/SectionHead";
import { Sparkles } from "@/components/ui/Sparkles";
import { awards, cpProfiles, ordinal, profile, topPercent, type Award } from "@/lib/content";

function rankLabel(rank: Award["rank"]) {
  if (typeof rank === "number") return ordinal(rank);
  return rank ?? "—";
}

function fieldLabel(award: Award) {
  if (!award.field) return award.category === "Intra-university" ? "RUET" : "—";
  return `${award.field.toLocaleString("en-US")}+ ${award.team === "Individual" ? "coders" : "teams"}`;
}

function CategoryTag({ category }: { category?: string }) {
  if (!category) return null;
  const tone =
    category === "ICPC"
      ? "border-line bg-accent text-accent-ink"
      : category === "National IUPC"
        ? "border-line bg-ink text-paper"
        : "border-rule-strong bg-card text-muted";
  return (
    <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${tone}`}>
      {category}
    </span>
  );
}

export function Achievements() {
  const results = awards.filter((award) => award.contest);
  const featured = results.filter((award) => award.featured);
  const standings = [...results].sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  const solved = profile.stats?.find((stat) => /problem/i.test(stat.label));

  return (
    <section id="achievements" className="py-20 md:py-28">
      <SectionHead
        kicker="Achievements"
        title="Competitive programming, ranked"
        intro="Contests are where I learned to think fast and write correct code under pressure: two ICPC Asia Dhaka Regionals, a top-10 IUPC finish, and thousands of solved problems."
      />

      {/* Ratings across judges */}
      <Reveal className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5" stagger={0.06}>
        {cpProfiles.map((cp) => (
          <a
            key={cp.judge}
            data-reveal
            href={cp.url}
            target="_blank"
            rel="noreferrer"
            className="hard-card group flex flex-col p-4 transition-transform duration-200 hover:-translate-y-1"
          >
            <span className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              {cp.judge}
              <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
            <span className="mt-3 text-[1.9rem] font-black leading-none tracking-[-0.04em] text-ink">{cp.value}</span>
            <span className="mt-1.5 text-[13px] text-muted">{cp.label}</span>
            <span className="mt-auto pt-3 font-mono text-[11px] text-ink/70">@{cp.handle}</span>
          </a>
        ))}
        {solved ? (
          <div data-reveal className="relative col-span-2 flex flex-col justify-between rounded-[20px] border border-line bg-gold p-4 shadow-[var(--shadow-hard)] md:col-span-1">
            <Sparkles items={[{ top: "10%", left: "78%", size: 14, delay: 0.3 }, { top: "62%", left: "88%", size: 10, delay: 1.6 }]} />
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] opacity-85">All judges</span>
            <span className="mt-3 text-[1.9rem] font-black leading-none tracking-[-0.04em]">{solved.value}</span>
            <span className="mt-1.5 text-[13px] opacity-90">{solved.label}</span>
          </div>
        ) : null}
      </Reveal>

      {/* Featured finishes */}
      <Reveal className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
        {featured.map((award) => {
          const top = topPercent(award.rank, award.field);
          const link = award.links?.[0]?.url;
          const body = (
            <>
              <div className="flex items-start justify-between gap-3">
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
                  {award.logo?.startsWith("/") ? (
                    <Image src={award.logo} alt="" fill sizes="44px" className="object-contain p-1" />
                  ) : (
                    <Trophy className="absolute inset-0 m-auto text-gold" size={20} />
                  )}
                </span>
                {top ? (
                  <span className="relative rounded-full bg-gold px-2.5 py-1 font-mono text-[11px] font-semibold">
                    {top}
                    <Sparkles items={[{ top: "-55%", left: "88%", size: 11, delay: 0.9 }]} />
                  </span>
                ) : null}
              </div>
              <p className="mt-5 text-[2.4rem] font-black leading-none tracking-[-0.05em] text-ink">{rankLabel(award.rank)}</p>
              <p className="mt-1 text-[13px] text-muted">of {fieldLabel(award)}</p>
              <p className="mt-4 text-[15px] font-bold leading-snug text-ink">{award.contest}</p>
              <p className="mt-1 text-[13px] text-muted">
                {award.year} · Team {award.team}
              </p>
            </>
          );
          return link ? (
            <a key={award.title} data-reveal href={link} target="_blank" rel="noreferrer" className="hard-card block p-5 transition-transform duration-200 hover:-translate-y-1">
              {body}
            </a>
          ) : (
            <div key={award.title} data-reveal className="hard-card p-5">
              {body}
            </div>
          );
        })}
      </Reveal>

      {/* Full standings */}
      <Reveal className="hard-card mt-10 overflow-hidden" y={24}>
        <div className="flex items-center justify-between border-b-2 border-line bg-paper-2 px-5 py-3">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">All standings</p>
          <p className="font-mono text-[11px] text-muted">{standings.length} contests · 2021–2026</p>
        </div>
        <div className="hidden grid-cols-[64px_minmax(0,1fr)_88px_120px_150px_88px] gap-4 border-b border-rule-strong px-5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted md:grid">
          <span>Year</span>
          <span>Contest</span>
          <span>Rank</span>
          <span>Field</span>
          <span>Team</span>
          <span className="text-right">Percentile</span>
        </div>
        <ol>
          {standings.map((award) => {
            const top = topPercent(award.rank, award.field);
            const link = award.links?.find((l) => l.url)?.url;
            return (
              <li
                key={award.title}
                className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-rule-strong px-5 py-3 last:border-b-0 hover:bg-paper-2 md:grid-cols-[64px_minmax(0,1fr)_88px_120px_150px_88px]"
              >
                <span className="font-mono text-[13px] text-muted">{award.year}</span>
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  {link ? (
                    <a href={link} target="_blank" rel="noreferrer" className="truncate text-[15px] font-semibold text-ink underline decoration-accent/50 decoration-2 underline-offset-4 hover:decoration-accent">
                      {award.contest}
                    </a>
                  ) : (
                    <span className="truncate text-[15px] font-semibold text-ink">{award.contest}</span>
                  )}
                  <CategoryTag category={award.category} />
                </span>
                <span className="text-right text-[15px] font-black tracking-[-0.02em] text-ink md:text-left">{rankLabel(award.rank)}</span>
                <span className="col-start-2 text-[13px] text-muted md:col-start-auto">{fieldLabel(award)}</span>
                <span className="col-start-2 truncate font-mono text-[12px] text-muted md:col-start-auto">{award.team}</span>
                <span className="col-start-3 row-start-2 text-right md:col-start-auto md:row-start-auto">
                  {top ? <span className="font-mono text-[12px] font-semibold text-gold">{top}</span> : <span className="text-muted">—</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </section>
  );
}
