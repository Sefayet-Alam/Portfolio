"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, Maximize2, X } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";
import { SectionHead } from "@/components/ui/SectionHead";
import { certifications, type Certification } from "@/lib/content";

/*
 * Equal-size cards in a centred flex-wrap: four per row on large screens,
 * two on tablets. A short last row sits centred instead of leaving a hole.
 */
const CARD_WIDTH = "w-full md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-4.5rem)/4)]";

export function Certificates() {
  const [open, setOpen] = useState<Certification | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section id="certificates" className="py-20 md:py-28">
      <SectionHead kicker="Certificates" title="Courses & credentials" intro="Click a certificate to see it full size." />

      <Reveal className="mt-12 flex flex-wrap justify-center gap-6" stagger={0.07}>
        {certifications.map((cert) => (
          <article key={cert.name} data-reveal className={`hard-card flex flex-col overflow-hidden ${CARD_WIDTH}`}>
            {cert.image ? (
              <button
                type="button"
                onClick={() => setOpen(cert)}
                aria-label={`View ${cert.name} certificate full size`}
                className="group relative block aspect-[16/10] w-full overflow-hidden border-b-2 border-line bg-[#f3f1ec]"
              >
                <Image
                  src={cert.image}
                  alt={`${cert.name} certificate`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 280px"
                  className="object-contain p-2.5 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border-2 border-line bg-card text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Maximize2 size={15} />
                </span>
              </button>
            ) : null}
            <div className="flex flex-1 flex-col p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                {cert.issuer}
                {cert.issued ? ` · ${cert.issued}` : ""}
              </p>
              <h3 className="mt-2 text-[15px] font-bold leading-snug tracking-[-0.01em] text-ink">{cert.name}</h3>
              
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                {cert.credentialId ? <span className="min-w-0 truncate font-mono text-[11px] text-muted" title={cert.credentialId}>ID {cert.credentialId}</span> : <span />}
                {cert.link ? (
                  <a
                    href={cert.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[14px] font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4"
                  >
                    Verify
                    <ArrowUpRight size={14} />
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </Reveal>

      {open?.image ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={open.name}
          onClick={() => setOpen(null)}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-10"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(null)}
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border-2 border-white bg-black text-white"
          >
            <X size={18} />
          </button>
          <div className="relative h-full max-h-[80vh] w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
            <Image src={open.image} alt={`${open.name} certificate`} fill sizes="90vw" className="object-contain" />
          </div>
          <p className="mt-4 text-center text-sm text-white/85">
            {open.name} · {open.issuer}
          </p>
        </div>
      ) : null}
    </section>
  );
}
