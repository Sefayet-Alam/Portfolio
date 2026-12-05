import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal, ScaleIn } from "@/components/motion/primitives";
import { SectionHead } from "@/components/ui/SectionHead";
import { publications, type Publication } from "@/lib/content";

export function statusTone(status?: string) {
  if (/accepted|published/i.test(status ?? "")) return "bg-accent text-accent-ink border-line";
  if (/submitted|review/i.test(status ?? "")) return "bg-ink text-paper border-line";
  return "bg-card text-muted border-rule-strong border-dashed";
}

function statusLabel(status?: string) {
  if (/submitted/i.test(status ?? "")) return "Under review";
  return status ?? "";
}

function PaperCard({ paper, index }: { paper: Publication; index: number }) {
  const results = paper.results;
  const flip = index % 2 === 1;
  return (
    <article className="hard-card overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b-2 border-line bg-paper-2 px-5 py-3 sm:px-7">
        <span className="font-mono text-[11px] font-semibold text-muted">{String(index + 1).padStart(2, "0")}</span>
        <span
          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${statusTone(paper.status)}`}
        >
          {statusLabel(paper.status)}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{paper.kind}</span>
        <span className="ml-auto text-[13px] text-muted">{paper.date}</span>
      </div>

      <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-12 lg:gap-10">
        <div className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
          <h3 className="text-[clamp(1.2rem,1.9vw,1.55rem)] font-extrabold leading-[1.2] tracking-[-0.02em] text-ink">
            {paper.title}
          </h3>
          <p className="mt-2 text-[14px] leading-6 text-muted">{paper.org}</p>
          <ul className="mt-5 space-y-2.5">
            {(paper.bullets ?? []).map((bullet) => (
              <li key={bullet} className="flex gap-3 text-[15px] leading-7 text-ink/85">
                <span className="mt-[0.72rem] h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" aria-hidden />
                {bullet}
              </li>
            ))}
          </ul>
          {results ? (
            <dl className="mt-6 grid gap-3 sm:grid-cols-3">
              {results.map((result) => (
                <div key={result.label} className="rounded-xl border border-line bg-paper px-4 py-3">
                  <dd className="text-[1.45rem] font-black leading-tight tracking-[-0.04em] text-ink">{result.value}</dd>
                  <dt className="mt-1 text-[12px] leading-4 text-muted">{result.label}</dt>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        {paper.media ? (
          <ScaleIn className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
            <figure>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-white">
                <Image
                  src={paper.media.src}
                  alt={paper.media.caption ?? paper.media.label ?? ""}
                  fill
                  sizes="(max-width: 1024px) 100vw, 440px"
                  className="object-contain p-2"
                />
              </div>
              <figcaption className="mt-2 text-xs leading-5 text-muted">
                {paper.media.caption}
                {paper.media.credit ? (
                  paper.media.creditUrl ? (
                    <>
                      {" · "}
                      <a href={paper.media.creditUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                        {paper.media.credit}
                      </a>
                    </>
                  ) : (
                    ` · ${paper.media.credit}`
                  )
                ) : null}
              </figcaption>
            </figure>
          </ScaleIn>
        ) : null}
      </div>
    </article>
  );
}

export function Research() {
  const counts = {
    accepted: publications.filter((p) => /accepted|published/i.test(p.status ?? "")).length,
    review: publications.filter((p) => /submitted|review/i.test(p.status ?? "")).length,
    progress: publications.filter((p) => /progress/i.test(p.status ?? "")).length,
  };

  return (
    <section id="research" className="py-20 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHead
          kicker="Research"
          title="Publications & thesis"
          intro="Multimodal misinformation and NLP. Every status below is exactly where the work stands today."
        />
        <Reveal className="flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
          {counts.accepted ? (
            <span data-reveal className="rounded-full border border-line bg-accent px-3 py-1 text-accent-ink">
              {counts.accepted} accepted
            </span>
          ) : null}
          {counts.review ? (
            <span data-reveal className="rounded-full border border-line bg-ink px-3 py-1 text-paper">
              {counts.review} under review
            </span>
          ) : null}
          {counts.progress ? (
            <span data-reveal className="rounded-full border border-dashed border-rule-strong px-3 py-1 text-muted">
              {counts.progress} in progress
            </span>
          ) : null}
        </Reveal>
      </div>

      <div className="mt-12 space-y-8">
        {publications.map((paper, index) => (
          <Reveal key={paper.title} y={32}>
            <PaperCard paper={paper} index={index} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-8">
        <Link data-reveal href="/publication" className="hard-btn">
          Full research notebook
          <ArrowUpRight size={15} />
        </Link>
      </Reveal>
    </section>
  );
}
