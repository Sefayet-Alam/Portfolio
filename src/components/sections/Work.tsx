import Image from "next/image";
import { ArrowUpRight, Github } from "lucide-react";
import { Reveal, ScaleIn } from "@/components/motion/primitives";
import { SectionHead } from "@/components/ui/SectionHead";
import { VideoFacade } from "@/components/ui/VideoFacade";
import { projects, youtubeThumb, type Project } from "@/lib/content";

function Media({ project }: { project: Project }) {
  const poster = project.poster ?? youtubeThumb(project.video) ?? project.image;

  if (project.video && poster) {
    return <VideoFacade url={project.video} poster={poster} title={project.name} />;
  }

  return (
    <div className="group/media relative aspect-video overflow-hidden bg-paper-2">
      {project.image ? (
        <Image
          src={project.image}
          alt={`${project.name} preview`}
          fill
          sizes="(max-width: 1024px) 100vw, 560px"
          className="object-cover transition-transform duration-700 ease-out group-hover/media:scale-[1.04]"
        />
      ) : null}
      {project.photo ? (
        <div className="absolute bottom-3 right-3 w-[38%] overflow-hidden rounded-lg border-2 border-line shadow-[var(--shadow-hard-sm)]">
          <div className="relative aspect-[4/3]">
            <Image src={project.photo} alt={`Team photo for ${project.name}`} fill sizes="220px" className="object-cover" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Row({ project, index }: { project: Project; index: number }) {
  const flip = index % 2 === 1;
  const title = project.name.replace(/-/g, " ");

  return (
    <article className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <ScaleIn className={flip ? "lg:order-2" : ""}>
        <div className="hard-card overflow-hidden p-2.5">
          <div className="overflow-hidden rounded-[10px] border-2 border-line">
            <Media project={project} />
          </div>
        </div>
      </ScaleIn>

      <Reveal className={flip ? "lg:order-1" : ""}>
        <p data-reveal className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
          {String(index + 1).padStart(2, "0")} / {project.year} · {project.kind}
        </p>
        <h3
          data-reveal
          className="mt-3 text-[clamp(1.45rem,2.3vw,1.9rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-ink"
        >
          {title}
        </h3>
        {project.pitch ? (
          <p data-reveal className="mt-3 text-xl leading-8 text-muted">
            {project.pitch}
          </p>
        ) : null}
        <ul data-reveal className="mt-5 space-y-2">
          {project.bullets.slice(0, 3).map((bullet) => (
            <li key={bullet} className="flex gap-3 text-[16px] leading-7 text-ink/85">
              <span className="mt-[0.6rem] h-2 w-2 shrink-0 border-2 border-accent bg-accent/25" aria-hidden />
              {bullet}
            </li>
          ))}
        </ul>
        <ul data-reveal className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="rounded-lg border border-rule-strong px-2.5 py-1 font-mono text-xs text-muted"
            >
              {tech}
            </li>
          ))}
        </ul>
        <div data-reveal className="mt-7 flex flex-wrap gap-3">
          {project.live ? (
            <a href={project.live} target="_blank" rel="noreferrer" className="hard-btn hard-btn-accent">
              Open live
              <ArrowUpRight size={16} />
            </a>
          ) : null}
          {project.repo ? (
            <a href={project.repo} target="_blank" rel="noreferrer" className="hard-btn">
              <Github size={16} />
              Source
            </a>
          ) : null}
        </div>
      </Reveal>
    </article>
  );
}

export function Work() {
  return (
    <section id="projects" className="py-20 md:py-28">
      <SectionHead
        kicker="Selected work"
        title="Things I’ve shipped"
        intro="Agent systems, full-stack apps, a game jam entry and a mobile app. Press play to watch the demos."
      />
      <div className="mt-16 space-y-24 md:space-y-32">
        {projects.map((project, index) => (
          <Row key={project.name} project={project} index={index} />
        ))}
      </div>
    </section>
  );
}
