import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Reveal, Rise, Line } from "@/components/motion/primitives";
import { boldSegments, profile } from "@/lib/content";

/* Syntax-highlight helpers for the hero code card. */
const K = ({ children }: { children: string }) => <span className="text-[#c678dd]">{children}</span>;
const S = ({ children }: { children: string }) => <span className="text-[#98c379]">&quot;{children}&quot;</span>;
const N = ({ children }: { children: string }) => <span className="text-[#d19a66]">{children}</span>;
const P = ({ children }: { children: string }) => <span className="text-[#e5c07b]">{children}</span>;
const C = ({ children }: { children: string }) => <span className="italic text-[#7f848e]">{children}</span>;

const LINES: React.ReactNode[] = [
  <C key="c">{"// whoami.ts"}</C>,
  <>
    <K>export const</K> <span className="text-[#61afef]">sefayet</span> = {"{"}
  </>,
  <>
    {"  "}
    <P>role</P>: <S>Software Engineer</S>,
  </>,
  <>
    {"  "}
    <P>at</P>: <S>Frontier Semiconductor</S>,
  </>,
  <>
    {"  "}
    <P>papers</P>: {"{ "}<P>accepted</P>: <S>ICCIT 2026</S>, <P>review</P>: <S>IEEE Access</S>{" }"},
  </>,
  <>
    {"  "}
    <P>codeforces</P>: {"{ "}
    <P>max</P>: <N>1770</N>, <P>rank</P>: <S>Expert</S>
    {" }"},
  </>,
  <>
    {"  "}
    <P>icpcDhaka</P>: [<N>2024</N>, <N>2025</N>],
  </>,
  <>
    {"  "}
    <P>stack</P>: [<S>C++</S>, <S>Python</S>, <S>TS</S>, <S>LangChain</S>],
  </>,
  <>{"};"}</>,
];

/** Hero: who, what, two calls to action; a small code card carries the facts. */
export function Hero() {
  return (
    <section id="about" className="grid items-center gap-12 pb-16 pt-12 md:pb-24 md:pt-20 lg:min-h-[calc(72svh-72px)] lg:grid-cols-12">
      <div className="lg:col-span-7">
        <Reveal>
          <p data-reveal className="kicker whitespace-nowrap">
            {profile.title}
          </p>
        </Reveal>

        <Rise as="h1" className="mt-5 text-[clamp(2.5rem,5.2vw,4.1rem)] font-black leading-[1] tracking-[-0.045em] text-ink">
          <Line>
            Sefayet Alam<span className="text-accent">.</span>
          </Line>
        </Rise>

        <Reveal start="top 95%" className="mt-6 max-w-2xl">
          <p data-reveal className="text-[clamp(1.1rem,1.6vw,1.35rem)] leading-[1.55] text-ink/80">
            {boldSegments(profile.statement ?? profile.title).map((part, index) =>
              part.bold ? (
                <strong key={index} className="font-semibold text-ink">
                  {part.text}
                </strong>
              ) : (
                <span key={index}>{part.text}</span>
              ),
            )}
          </p>

          <div data-reveal className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#projects" className="hard-btn hard-btn-accent h-12 pl-5 pr-1.5">
              See the work
              <span className="grid h-9 w-9 place-items-center rounded-full bg-accent-ink text-accent">
                <ArrowDown size={16} />
              </span>
            </a>
            <Link
              href="/fun"
              className="group inline-flex min-h-12 items-center gap-2.5 rounded-full border-2 border-dashed border-rule-strong px-4 text-[14px] text-muted transition-colors duration-200 hover:border-accent hover:text-ink"
            >
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
              There’s a desktop version of this
              <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </div>

      <Reveal className="lg:col-span-5" y={36}>
        <figure data-reveal className="overflow-hidden rounded-2xl border-2 border-line bg-[#1e2127] shadow-[var(--shadow-hard)]" aria-label="Profile summary as code">
          <div className="flex items-center gap-2 border-b border-white/10 bg-[#181a1f] px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="ml-3 rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] text-white/70">whoami.ts</span>
          </div>
          <pre className="overflow-x-auto px-4 py-4 font-mono text-[12.5px] leading-[1.75] text-[#abb2bf] sm:text-[13px]">
            {LINES.map((line, index) => (
              <div key={index} className="flex">
                <span className="mr-4 w-5 shrink-0 select-none text-right text-white/25">{index + 1}</span>
                <span className="whitespace-pre">{line}</span>
              </div>
            ))}
            <div className="flex">
              <span className="mr-4 w-5 shrink-0 select-none text-right text-white/25">{LINES.length + 1}</span>
              <span className="code-caret inline-block h-[1.1em] w-[7px] translate-y-[3px] bg-[#ff4b3e]" aria-hidden />
            </div>
          </pre>
        </figure>
      </Reveal>
    </section>
  );
}
