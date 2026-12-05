import { Reveal } from "@/components/motion/primitives";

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
        className="mt-4 text-[clamp(2.1rem,4.4vw,3.4rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink"
      >
        {title}
      </h2>
      {intro ? (
        <p data-reveal className="mt-4 max-w-2xl text-lg leading-8 text-muted">
          {intro}
        </p>
      ) : null}
    </Reveal>
  );
}
