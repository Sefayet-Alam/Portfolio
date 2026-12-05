import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Line, Reveal, Rise } from "@/components/motion/primitives";
import { boldSegments, profile } from "@/lib/content";

/**
 * Hero: location kicker, two-line display name, one-sentence statement,
 * exactly two calls to action. No stats or badges here by design.
 */
export function Hero() {
  const [first, ...rest] = profile.name.split(" ").slice(-2);
  const last = rest.join(" ");

  return (
    <section
      id="about"
      className="relative flex min-h-[calc(100svh-72px)] flex-col justify-center pb-20 pt-10 md:pb-28"
    >
      <Reveal>
        <p data-reveal className="kicker">
          {profile.location}
        </p>
      </Reveal>

      <Rise
        as="h1"
        className="mt-6 max-w-6xl text-[clamp(4.2rem,13.5vw,11.5rem)] font-black uppercase leading-[0.86] tracking-[-0.055em] text-ink"
      >
        <Line>{first}</Line>
        <Line>
          {last}
          <span className="text-accent">.</span>
        </Line>
      </Rise>

      <Reveal start="top 95%" className="mt-10 max-w-4xl">
        <p
          data-reveal
          className="text-[clamp(1.45rem,3.1vw,2.6rem)] font-normal leading-[1.18] tracking-[-0.02em] text-ink"
        >
          {boldSegments(profile.statement ?? profile.title).map((part, index) =>
            part.bold ? (
              <strong key={index} className="font-bold">
                {part.text}
              </strong>
            ) : (
              <span key={index}>{part.text}</span>
            ),
          )}
        </p>

        <div data-reveal className="mt-10 flex flex-wrap items-center gap-4">
          <a href="#projects" className="hard-btn hard-btn-accent h-14 pl-6 pr-2 text-base">
            See the work
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-ink text-accent">
              <ArrowDown size={18} />
            </span>
          </a>
          <Link
            href="/fun"
            className="group inline-flex min-h-14 items-center gap-3 rounded-full border-2 border-dashed border-rule-strong px-5 text-[15px] text-muted transition-colors duration-200 hover:border-accent hover:text-ink"
          >
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
            There’s a desktop version of this
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
