import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";
import { SectionHead } from "@/components/ui/SectionHead";
import { awards, certifications, profile, splitOrg, studies } from "@/lib/content";

function CardTitle({ children }: { children: string }) {
  return (
    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{children}</p>
  );
}

export function Rest() {
  // Contests worth leading with: ICPC, top IUPC finishes, hackathon, Meta.
  const featuredAwards = awards.filter((award) =>
    /ICPC|UIU|Hackathon|Meta Hacker/i.test(award.title),
  );

  return (
    <section id="education" className="py-24 md:py-36">
      <SectionHead kicker="The rest of it" title="Education, contests, certificates" />

      <Reveal className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
        {/* Education */}
        <article data-reveal className="hard-card p-6 sm:p-7">
          <CardTitle>Education</CardTitle>
          <ul className="mt-5 divide-y divide-rule-strong">
            {studies.map((study) => {
              const { org } = splitOrg(study.org);
              return (
                <li key={study.title} className="py-4 first:pt-0 last:pb-0">
                  <p className="text-[17px] font-bold leading-snug tracking-[-0.01em] text-ink">{study.title}</p>
                  <p className="mt-1 text-[15px] leading-6 text-muted">{org}</p>
                  <p className="mt-1 text-sm text-muted">
                    {study.bullets?.[0]} · {study.date}
                  </p>
                </li>
              );
            })}
          </ul>
        </article>

        {/* Contests */}
        <article data-reveal className="hard-card p-6 sm:p-7">
          <CardTitle>Contests & awards</CardTitle>
          <div className="mt-5 grid grid-cols-3 gap-2 border-b border-rule-strong pb-5">
            {(profile.stats ?? []).map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-black tracking-[-0.04em] text-ink">{stat.value}</p>
                <p className="mt-1 text-[11px] leading-4 text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
          <ul className="divide-y divide-rule-strong">
            {featuredAwards.map((award) => {
              const link = award.links?.[0]?.url;
              return (
                <li key={award.title} className="py-3.5">
                  {link ? (
                    <a
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-start gap-1 text-[15px] font-semibold leading-snug text-ink underline decoration-accent decoration-2 underline-offset-4"
                    >
                      {award.title}
                      <ArrowUpRight size={14} className="mt-0.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  ) : (
                    <p className="text-[15px] font-semibold leading-snug text-ink">{award.title}</p>
                  )}
                  <p className="mt-1 text-sm text-muted">{award.org}</p>
                </li>
              );
            })}
          </ul>
        </article>

        {/* Certificates: spans both columns on md so the grid has no gap. */}
        <article data-reveal className="hard-card p-6 sm:p-7 md:col-span-2 lg:col-span-1">
          <CardTitle>Certificates</CardTitle>
          <ul className="mt-5 divide-y divide-rule-strong">
            {certifications.map((cert) => (
              <li key={cert.name} className="py-3.5 first:pt-0">
                {cert.link ? (
                  <a
                    href={cert.link}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-start gap-1 text-[15px] font-semibold leading-snug text-ink underline decoration-accent decoration-2 underline-offset-4"
                  >
                    {cert.name}
                    <ArrowUpRight size={14} className="mt-0.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                ) : (
                  <p className="text-[15px] font-semibold text-ink">{cert.name}</p>
                )}
                <p className="mt-1 text-sm text-muted">
                  {cert.issuer}
                  {cert.issued ? ` · ${cert.issued}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </article>
      </Reveal>
    </section>
  );
}
