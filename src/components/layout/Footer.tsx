import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";
import { profile } from "@/lib/content";
import { headingSparkles, Sparkles } from "@/components/ui/Sparkles";

const socials = [
  { label: "GitHub", href: profile.links.github },
  { label: "LinkedIn", href: profile.links.linkedin },
  { label: "Scholar", href: profile.links.scholar },
  { label: "Codeforces", href: profile.links.codeforces },
];

/** Contact chapter + the "boring half" callout + credits. */
export function Footer() {
  return (
    <footer id="contact" className="border-t-2 border-line bg-paper-2">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 md:py-36">
        <Reveal>
          <p data-reveal className="kicker">
            Contact
          </p>
          <h2
            data-reveal
            className="relative mt-5 w-fit text-[clamp(2rem,4.2vw,3.2rem)] font-black leading-[0.95] tracking-[-0.05em] text-ink"
          >
            Let’s build something<span className="text-gold">.</span>
            <Sparkles items={headingSparkles("Contact")} />
          </h2>
          <p data-reveal className="mt-6 max-w-xl text-lg leading-8 text-muted">
            Open to engineering and research conversations. Email is the fastest way to reach me.
          </p>

          <a
            data-reveal
            href={`mailto:${profile.email}`}
            className="group mt-10 inline-block max-w-full break-all text-[clamp(1.1rem,2.2vw,1.6rem)] font-bold tracking-[-0.03em] text-ink"
          >
            {profile.email}
            <span className="mt-1 block h-[4px] origin-left bg-accent transition-transform duration-500 ease-out group-hover:scale-x-[1.03]" />
          </a>

          <div data-reveal className="mt-10 flex flex-wrap gap-3">
            {socials.map((social) => (
              <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="hard-btn">
                {social.label}
                <ArrowUpRight size={16} />
              </a>
            ))}
            <a href={profile.links.resume} target="_blank" rel="noreferrer" className="hard-btn hard-btn-accent">
              Résumé
              <ArrowDown size={16} />
            </a>
          </div>
        </Reveal>

        <Reveal className="mt-20">
          <div
            data-reveal
            className="grid gap-8 rounded-[22px] border border-dashed border-rule-strong p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-center"
          >
            <div className="max-w-xl space-y-3 text-[16px] leading-7 text-muted">
              <p className="font-semibold text-ink">Oh, and this page is the formal half.</p>
              <p>
                There is also a desktop. It has folders, a terminal that answers back, project demos you can play, a
                photo gallery of how I got here, and wallpapers you can change.
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 md:items-center">
              <Link href="/fun" className="hard-btn hard-btn-accent h-14 px-6 text-base">
                Open SefOS
                <ArrowRight size={18} />
              </Link>
              <span className="text-sm text-muted">Best on a laptop or desktop.</span>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="border-t-2 border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            {profile.name} · {profile.location}
          </p>
          <p>Built with Next.js, GSAP and Lenis. </p>
        </div>
      </div>
    </footer>
  );
}
