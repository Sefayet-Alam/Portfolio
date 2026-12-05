import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";
import { profile, publications } from "@/lib/content";

function tone(status?: string) {
  if (/accepted|published/i.test(status ?? "")) return "bg-accent text-accent-ink border-line";
  if (/submitted/i.test(status ?? "")) return "bg-card text-ink border-line";
  return "bg-paper-2 text-muted border-rule-strong border-dashed";
}

/** Full research notebook for /publication: every paper with all details. */
export function Publications() {
  return (
    <section className="py-16 md:py-24">
      <Reveal className="grid gap-8 border-b-2 border-line pb-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p data-reveal className="kicker">
            Research notebook
          </p>
          <h1
            data-reveal
            className="mt-4 text-[clamp(2.6rem,6vw,4.6rem)] font-black leading-[0.95] tracking-[-0.05em] text-ink"
          >
            Papers & manuscripts<span className="text-accent">.</span>
          </h1>
          <p data-reveal className="mt-5 max-w-2xl text-lg leading-8 text-muted">
            MAGE-SBF is accepted at ICCIT 2026. The NLP manuscripts are still under review or in progress, and each
            status is shown as it stands.
          </p>
        </div>
        <a data-reveal href={profile.links.scholar} target="_blank" rel="noreferrer" className="hard-btn self-start">
          Google Scholar
          <ArrowUpRight size={16} />
        </a>
      </Reveal>

      <div className="mt-12 space-y-10">
        {publications.map((paper) => (
          <Reveal key={paper.title} as="article" className="hard-card overflow-hidden" y={36}>
            <div className="flex flex-wrap items-center gap-3 border-b-2 border-line bg-paper-2 px-6 py-4 sm:px-8">
              <span
                className={`rounded-full border-2 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] ${tone(paper.status)}`}
              >
                {paper.status}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{paper.kind}</span>
              <span className="ml-auto text-sm text-muted">{paper.date}</span>
            </div>
            <div className={`grid gap-8 p-6 sm:p-8 ${paper.media ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : ""}`}>
              <div data-reveal>
                <h2 className="text-[clamp(1.4rem,2.4vw,2rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-ink">
                  {paper.title}
                </h2>
                <p className="mt-2 text-[15px] text-muted">{paper.org}</p>
                <ul className="mt-6 space-y-3">
                  {(paper.bullets ?? []).map((bullet) => (
                    <li key={bullet} className="flex gap-3 text-[16px] leading-7 text-ink/85">
                      <span className="mt-[0.6rem] h-2 w-2 shrink-0 border-2 border-accent bg-accent/25" aria-hidden />
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
              {paper.media ? (
                <figure data-reveal>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-line bg-white">
                    <Image
                      src={paper.media.src}
                      alt={paper.media.caption ?? paper.media.label ?? ""}
                      fill
                      sizes="(max-width: 1024px) 100vw, 440px"
                      className="object-contain p-2"
                    />
                  </div>
                  <figcaption className="mt-2 text-xs text-muted">
                    {paper.media.caption}
                    {paper.media.credit ? ` · ${paper.media.credit}` : ""}
                  </figcaption>
                </figure>
              ) : null}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
