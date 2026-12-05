"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, FileText, FlaskConical } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";
import { SectionHead } from "@/components/ui/SectionHead";
import { publications } from "@/lib/content";

const STAGES = [
  { label: "Input", title: "Image + caption", note: "a real photo, maybe a misleading line" },
  { label: "Encoder", title: "CLIP ViT-L/14", note: "shared image–text space" },
  { label: "Features", title: "88 similarities", note: "dense geometric signals" },
  { label: "Fusion", title: "Stacked ensemble", note: "LogReg · HistGBDT · ExtraTrees · RF · MLP" },
  { label: "Output", title: "Out-of-context score", note: "offline, no web retrieval" },
];

const RESULTS = [
  { value: "87.43%", label: "AUROC · NewsCLIPpings" },
  { value: "84.21%", label: "AUROC · MMFakeBench" },
];

function statusTone(status?: string) {
  if (/accepted|published/i.test(status ?? "")) return "bg-accent text-accent-ink border-line";
  if (/submitted/i.test(status ?? "")) return "bg-card text-ink border-line";
  return "bg-paper-2 text-muted border-rule-strong border-dashed";
}

/** Pipeline whose connectors draw and nodes light up as it scrolls through. */
function Pipeline() {
  const ref = useRef<HTMLOListElement | null>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: root, start: "top 78%", end: "bottom 50%", scrub: 0.6 },
      });
      root.querySelectorAll<HTMLElement>("[data-stage]").forEach((stage, index) => {
        const link = stage.querySelector<HTMLElement>("[data-link]");
        timeline.from(stage, { opacity: 0.25, y: 18, duration: 0.5 }, index * 0.5);
        if (link) timeline.from(link, { scaleX: 0, scaleY: 0, duration: 0.5 }, index * 0.5 + 0.25);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <ol ref={ref} className="grid gap-3 lg:grid-cols-5 lg:gap-0" aria-label="MAGE-SBF pipeline">
      {STAGES.map((stage, index) => (
        <li key={stage.title} data-stage className="relative flex lg:block">
          <div
            className={`relative z-10 w-full rounded-xl border-2 border-line p-4 lg:mr-6 ${
              index === STAGES.length - 1 ? "bg-accent text-accent-ink" : "bg-card text-ink"
            }`}
          >
            <p
              className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                index === STAGES.length - 1 ? "text-accent-ink/80" : "text-muted"
              }`}
            >
              {String(index + 1).padStart(2, "0")} · {stage.label}
            </p>
            <p className="mt-2 text-[17px] font-bold leading-tight tracking-[-0.01em]">{stage.title}</p>
            <p
              className={`mt-1 text-[13px] leading-5 ${
                index === STAGES.length - 1 ? "text-accent-ink/85" : "text-muted"
              }`}
            >
              {stage.note}
            </p>
          </div>
          {index < STAGES.length - 1 ? (
            <span
              data-link
              aria-hidden
              className="absolute left-6 top-full z-0 h-3 w-[2px] origin-top bg-line lg:left-auto lg:right-0 lg:top-1/2 lg:h-[2px] lg:w-6 lg:origin-left"
            />
          ) : null}
        </li>
      ))}
    </ol>
  );
}

export function Research() {
  const [featured, ...others] = publications;

  return (
    <section id="research" className="py-24 md:py-36">
      <SectionHead
        kicker="Research"
        title="Papers, not just demos"
        intro="Multimodal misinformation and NLP. Each status below is exactly where the work stands."
      />

      {featured ? (
        <Reveal className="hard-card mt-14 overflow-hidden" y={40}>
          <div className="flex flex-wrap items-center gap-3 border-b-2 border-line px-6 py-4 sm:px-8">
            <span
              className={`rounded-full border-2 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] ${statusTone(featured.status)}`}
            >
              {featured.status} · ICCIT 2026
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              {featured.kind}
            </span>
          </div>

          <div className="grid gap-10 p-6 sm:p-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div data-reveal>
              <h3 className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink">
                {featured.title}
              </h3>
              <p className="mt-3 text-[15px] leading-6 text-muted">{featured.org}</p>
              <ul className="mt-6 space-y-3">
                {(featured.bullets ?? []).slice(0, 3).map((bullet) => (
                  <li key={bullet} className="flex gap-3 text-[16px] leading-7 text-ink/85">
                    <span className="mt-[0.6rem] h-2 w-2 shrink-0 border-2 border-accent bg-accent/25" aria-hidden />
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>

            <div data-reveal className="grid content-start gap-4">
              {RESULTS.map((result) => (
                <div key={result.label} className="rounded-xl border-2 border-line bg-paper-2 p-5">
                  <p className="text-[clamp(2.4rem,4.6vw,3.6rem)] font-black leading-none tracking-[-0.05em] text-ink">
                    {result.value}
                  </p>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                    {result.label}
                  </p>
                </div>
              ))}
              <Link href="/publication" className="hard-btn mt-2 self-start">
                Read the details
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>

          <div className="border-t-2 border-line bg-paper px-6 py-8 sm:px-8">
            <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              How it works
            </p>
            <Pipeline />
          </div>
        </Reveal>
      ) : null}

      <Reveal className="mt-8 grid gap-8 md:grid-cols-2" stagger={0.12}>
        {others.map((paper) => (
          <article key={paper.title} data-reveal className="hard-card flex flex-col p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-line bg-paper-2 text-ink">
                {/thesis/i.test(paper.kind ?? "") ? <FileText size={18} /> : <FlaskConical size={18} />}
              </span>
              <span
                className={`rounded-full border-2 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] ${statusTone(paper.status)}`}
              >
                {paper.status}
              </span>
            </div>
            <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{paper.kind}</p>
            <h3 className="mt-2 text-xl font-bold tracking-[-0.02em] text-ink">{paper.title}</h3>
            <p className="mt-2 text-[15px] text-muted">{paper.org}</p>
            <p className="mt-4 text-[16px] leading-7 text-ink/85">{paper.bullets?.[0]}</p>
          </article>
        ))}
      </Reveal>
    </section>
  );
}
