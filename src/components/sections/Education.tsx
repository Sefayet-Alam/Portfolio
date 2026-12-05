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
        <p className="mt-5 flex items-baseline gap-2">
          <span className={`font-black tracking-[-0.04em] text-ink ${primary ? "text-4xl" : "text-2xl"}`}>{grade.value.split("/")[0].trim()}</span>
          <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-muted">
            {grade.label} / {grade.value.split("/")[1]?.trim()}
          </span>
        </p>
      ) : null}
      {bullets.length ? (
        <ul className={`space-y-2.5 ${primary ? "mt-6" : "mt-4"}`}>
          {bullets.map((bullet) => (
            <li key={bullet} className="flex gap-3 text-[15px] leading-7 text-ink/85">
              <span className="mt-[0.6rem] h-2 w-2 shrink-0 border-2 border-accent bg-accent/25" aria-hidden />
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
