"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SectionHead } from "@/components/ui/SectionHead";
import { Reveal } from "@/components/motion/primitives";
import { scrollToId } from "@/lib/motion/lenis";
import { splitOrg, work, yearOf, type Entry } from "@/lib/content";

function initials(name: string) {
  return name
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function Logo({ entry, size = 48 }: { entry: Entry; size?: number }) {
  const { org } = splitOrg(entry.org);
  return (
    <span
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-line bg-card"
      style={{ width: size, height: size }}
    >
      {entry.logo ? (
        <Image src={entry.logo} alt={`${org} logo`} fill sizes={`${size}px`} className="object-contain p-1" />
      ) : (
        <span className="text-xs font-bold text-ink">{initials(org)}</span>
      )}
    </span>
  );
}

/** One case card: dates, org, role, bullets with red square markers. */
export function CaseCard({ entry, id }: { entry: Entry; id?: string }) {
  const { org, place } = splitOrg(entry.org);
  const current = /present/i.test(entry.date);
  return (
    <article id={id} className="hard-card scroll-mt-28 p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="font-semibold text-ink">{entry.date}</span>
        {place ? <span className="text-muted">· {place}</span> : null}
        {current ? (
          <span className="ml-auto rounded-full bg-accent px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-ink">
            Current
          </span>
        ) : null}
      </div>
      <div className="mt-5 flex items-center gap-4">
        <Logo entry={entry} />
        <div>
          <h3 className="text-xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-2xl">
            {entry.title}
          </h3>
          <p className="mt-1 text-[15px] text-muted">{org}</p>
        </div>
      </div>
      {entry.bullets?.length ? (
        <ul className="mt-6 space-y-3">
          {entry.bullets.map((bullet) => (
            <li key={bullet} className="flex gap-3 text-[16px] leading-7 text-ink/85">
              <span className="mt-[0.6rem] h-2 w-2 shrink-0 border-2 border-accent bg-accent/25" aria-hidden />
              {bullet}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

export function Experience() {
  const [active, setActive] = useState(0);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  // The card crossing the middle band of the viewport is the active one.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const item of entries) {
          if (item.isIntersecting) {
            const index = Number((item.target as HTMLElement).dataset.index);
            setActive(index);
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    cards.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="experience" className="py-24 md:py-36">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHead kicker="Experience" title="Where I’ve been" />
          <ol className="mt-10 hidden space-y-1 lg:block" aria-label="Roles">
            {work.map((entry, index) => {
              const { org } = splitOrg(entry.org);
              const isActive = index === active;
              return (
                <li key={`${entry.title}-${entry.date}`}>
                  <button
                    type="button"
                    onClick={() => scrollToId(`role-${index}`)}
                    aria-current={isActive ? "step" : undefined}
                    className={`group flex w-full items-start gap-4 rounded-xl px-4 py-3 text-left transition-colors duration-300 ${
                      isActive ? "bg-paper-2" : "hover:bg-paper-2/60"
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 transition-colors duration-300 ${
                        isActive ? "border-line bg-accent" : "border-muted bg-transparent"
                      }`}
                      aria-hidden
                    />
                    <span>
                      <span
                        className={`block text-[16px] font-semibold transition-colors duration-300 ${
                          isActive ? "text-ink" : "text-muted"
                        }`}
                      >
                        {org}
                      </span>
                      <span className="block text-sm text-muted">
                        {entry.title.replace(/\s*\(.*\)/, "")} · {yearOf(entry.date)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="space-y-8">
          {work.map((entry, index) => (
            <Reveal key={`${entry.title}-${entry.date}`} y={40}>
              <div
                ref={(el) => {
                  cards.current[index] = el;
                }}
                data-index={index}
              >
                <CaseCard entry={entry} id={`role-${index}`} />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
