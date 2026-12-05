"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { resolvePath } from "@/lib/os/fs";
import type { Win } from "@/lib/os/windows";

/** Renders a document node (README, experience entry, paper, About.txt). */
export function Preview({ win }: { win: Win }) {
  const node = resolvePath(win.props.path ?? "");
  if (!node || node.type !== "file" || !node.doc) {
    return <p className="p-6 text-sm text-muted">Could not open this file.</p>;
  }
  const doc = node.doc;

  return (
    <article className="h-full overflow-auto bg-card px-7 py-7 sm:px-10">
      <div className="flex items-start gap-4">
        {doc.logo ? (
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-[#141414] bg-white">
            <Image src={doc.logo} alt="" fill sizes="56px" className="object-contain p-1" />
          </span>
        ) : null}
        <div className="min-w-0">
          {doc.meta ? (
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">{doc.meta}</p>
          ) : null}
          <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-[-0.03em]">{doc.heading}</h1>
          {doc.subheading ? <p className="mt-1 text-[15px] text-muted">{doc.subheading}</p> : null}
        </div>
      </div>

      {doc.image ? (
        <div className="relative mt-6 aspect-video overflow-hidden rounded-xl border-2 border-[#141414] bg-white">
          <Image src={doc.image} alt="" fill sizes="640px" className="object-contain" />
        </div>
      ) : null}

      {doc.paragraphs?.map((paragraph) => (
        <p key={paragraph} className="mt-5 text-[15px] leading-7 text-ink/85">
          {paragraph}
        </p>
      ))}

      {doc.bullets?.length ? (
        <ul className="mt-5 space-y-2.5">
          {doc.bullets.map((bullet) => (
            <li key={bullet} className="flex gap-3 text-[15px] leading-7 text-ink/85">
              <span className="mt-[0.55rem] h-2 w-2 shrink-0 bg-accent" aria-hidden />
              {bullet}
            </li>
          ))}
        </ul>
      ) : null}

      {doc.links?.length ? (
        <div className="mt-7 flex flex-wrap gap-3">
          {doc.links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target={link.url.startsWith("/") ? "_self" : "_blank"}
              rel="noreferrer"
              className="hard-btn"
            >
              {link.label}
              <ArrowUpRight size={15} />
            </a>
          ))}
        </div>
      ) : null}
    </article>
  );
}
