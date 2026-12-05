import { Reveal } from "@/components/motion/primitives";
import { SectionHead } from "@/components/ui/SectionHead";
import { splitOrg, studies, type Entry } from "@/lib/content";
import { Logo } from "./Experience";

/** "CGPA: 3.49 / 4.00" -> ["CGPA", "3.49 / 4.00"] */
function gradeOf(entry: Entry) {
  const line = entry.bullets?.find((b) => /GPA/i.test(b));
  if (!line) return null;
  const [label, value] = line.split(":").map((part) => part.trim());
  return { label, value, rest: (entry.bullets ?? []).filter((b) => b !== line) };
}

function StudyCard({ entry, primary = false }: { entry: Entry; primary?: boolean }) {
  const { org, place } = splitOrg(entry.org);
  const grade = gradeOf(entry);
  const bullets = grade ? grade.rest : (entry.bullets ?? []);
  return (
    <article data-reveal className={`hard-card flex h-full flex-col p-6 sm:p-7 ${primary ? "md:col-span-2" : ""}`}>
      <div className="flex items-start justify-between gap-4">
        <Logo entry={entry} size={primary ? 60 : 46} />
        <span className="font-mono text-[12px] text-muted">{entry.date}</span>
      </div>
      <h3 className={`mt-5 font-bold leading-tight tracking-[-0.02em] text-ink ${primary ? "text-2xl" : "text-lg"}`}>{entry.title}</h3>
      <p className="mt-1 text-[15px] text-muted">
        {org}
        {place ? ` · ${place}` : ""}
      </p>
      {grade ? (
        <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-line bg-paper-2 px-3 py-1 font-mono text-[12px] text-muted">
          <span className="uppercase tracking-[0.1em]">{grade.label}</span>
          <span className="font-semibold text-ink">{grade.value}</span>
        </p>
      ) : null}
      {bullets.length ? (
        <ul className={`space-y-2.5 ${primary ? "mt-6" : "mt-4"}`}>
          {bullets.map((bullet) => (
            <li key={bullet} className="flex gap-3 text-[15px] leading-7 text-ink/85">
              <span className="mt-[0.72rem] h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" aria-hidden />
              {bullet}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

export function Education() {
  const [university, ...schools] = studies;
  return (
    <section id="education" className="py-20 md:py-28">
      <SectionHead kicker="Education" title="Where I studied" />
      {/* RUET spans the full row; the two school cards share the row below (2 + 1 + 1 cells). */}
      <Reveal className="mt-12 grid gap-6 md:grid-cols-2" stagger={0.1}>
        {university ? <StudyCard entry={university} primary /> : null}
        {schools.map((school) => (
          <StudyCard key={school.title} entry={school} />
        ))}
      </Reveal>
    </section>
  );
}
