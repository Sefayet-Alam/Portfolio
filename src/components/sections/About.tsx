import Image from "next/image";
import { Reveal, ScaleIn, ScrubText } from "@/components/motion/primitives";
import { profile } from "@/lib/content";

/** Portrait in a hard-shadow frame, bio that sharpens as you scroll, stats. */
export function About() {
  const [lead, ...more] = profile.about ?? [];

  return (
    <section id="bio" className="py-24 md:py-36">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <ScaleIn className="relative mx-auto w-full max-w-[420px] lg:sticky lg:top-28">
          <div className="hard-card overflow-hidden p-0">
            <div className="relative aspect-[4/5]">
              <Image
                src={profile.portrait ?? profile.images.primary}
                alt="Portrait of Sefayet Alam in a white shirt, standing in a corridor"
                fill
                sizes="(max-width: 1024px) 90vw, 420px"
                className="object-cover object-[50%_30%]"
                priority={false}
              />
            </div>
            <div className="flex items-center justify-between border-t-2 border-line bg-card px-4 py-3">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                Sefayet Alam
              </span>
              <span className="h-2.5 w-2.5 rounded-full bg-accent" aria-hidden />
            </div>
          </div>
        </ScaleIn>

        <div>
          <Reveal>
            <p data-reveal className="kicker">
              About
            </p>
          </Reveal>
          {lead ? (
            <ScrubText
              text={lead}
              className="mt-6 text-[clamp(1.5rem,2.6vw,2.15rem)] font-medium leading-[1.3] tracking-[-0.02em] text-ink"
            />
          ) : null}

          <Reveal className="mt-8 space-y-5">
            {more.map((paragraph) => (
              <p key={paragraph} data-reveal className="max-w-2xl text-lg leading-8 text-muted">
                {paragraph}
              </p>
            ))}
          </Reveal>

          {profile.stats?.length ? (
            <Reveal className="mt-12 grid grid-cols-3 border-y-2 border-line">
              {profile.stats.map((stat, index) => (
                <div
                  key={stat.label}
                  data-reveal
                  className={`py-6 ${index > 0 ? "border-l-2 border-line pl-4 sm:pl-6" : "pr-4"}`}
                >
                  <p className="text-[clamp(1.6rem,3.4vw,2.6rem)] font-extrabold tracking-[-0.04em] text-ink">
                    {stat.value}
                  </p>
                  <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                    {stat.label}
                  </p>
                </div>
              ))}
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
