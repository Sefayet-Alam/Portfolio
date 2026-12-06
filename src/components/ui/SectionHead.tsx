import { Reveal } from "@/components/motion/primitives";
import { headingSparkles, Sparkles } from "@/components/ui/Sparkles";

type SectionHeadProps = {
  kicker: string;
  title: string;
  intro?: string;
  className?: string;
};

/** Plain-word kicker with a rule line, then a tight display heading. */
export function SectionHead({ kicker, title, intro, className }: SectionHeadProps) {
  return (
    <Reveal className={`max-w-3xl ${className ?? ""}`}>
      <p data-reveal className="kicker">
        {kicker}
      </p>
      <h2
        data-reveal
        className="relative mt-4 w-fit text-[clamp(1.7rem,2.9vw,2.4rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink"
      >
        {title}
        <Sparkles items={headingSparkles(kicker)} />
      </h2>
      {intro ? (
        <p data-reveal className="mt-3 max-w-2xl text-[16px] leading-7 text-muted">
          {intro}
        </p>
      ) : null}
    </Reveal>
  );
}
