"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, Menu, Monitor, Sparkles, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { scrollToId } from "@/lib/motion/lenis";

type HeaderProps = {
  resumeHref: string;
};

// Each id must match a section id on the home page.
const nav = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "achievements", label: "Achievements" },
  { id: "research", label: "Research" },
  { id: "projects", label: "Projects" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
];

export function Header({ resumeHref }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("about");
  const [scrolled, setScrolled] = useState(false);

  // Active link = the last section whose top has passed ~40% of the viewport.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      // Off the home page (e.g. /publication) only Research applies.
      if (!document.getElementById(nav[0].id)) {
        setActive(window.location.pathname.startsWith("/publication") ? "research" : "");
        return;
      }
      const line = window.innerHeight * 0.4;
      let current = nav[0].id;
      for (const item of nav) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= line) current = item.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // On other pages (e.g. /publication) the section is not here: go home.
  const go = (id: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    setOpen(false);
    if (document.getElementById(id)) scrollToId(id);
    else window.location.href = `/#${id}`;
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b-2 transition-[background-color,border-color] duration-300 ${
        scrolled
          ? "border-line bg-paper/90 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
        <a
          href="#about"
          onClick={go("about")}
          aria-label="Sefayet Alam, back to top"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-gold text-sm font-extrabold tracking-tight text-accent-ink shadow-[var(--shadow-hard-sm)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-[var(--shadow-lift)]"
        >
          SA
        </a>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
          {nav.map((item) => {
            const isActive = active === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={go(item.id)}
                aria-current={isActive ? "true" : undefined}
                className={`relative px-2.5 py-2 text-[14px] font-medium transition-colors duration-200 hover:text-ink ${
                  isActive ? "text-ink" : "text-muted"
                }`}
              >
                {item.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-2.5 -bottom-0.5 h-[2px] origin-left bg-accent transition-transform duration-300 ease-out ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/fun"
            aria-label="Open the desktop version"
            title="Desktop version"
            className="hidden h-11 w-11 place-items-center rounded-full border border-line bg-card text-ink shadow-[var(--shadow-hard-sm)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-[var(--shadow-lift)] 2xl:grid"
          >
            <Monitor size={17} />
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("open-chat"))}
            aria-label="Ask my AI assistant"
            className="hard-btn hard-btn-accent px-3 sm:px-4"
          >
            <Sparkles size={16} />
            <span className="hidden sm:inline">Ask AI</span>
          </button>
          <a
            href={resumeHref}
            target="_blank"
            rel="noreferrer"
            className="hard-btn hidden sm:inline-flex"
          >
            Résumé
            <ArrowDown size={16} />
          </a>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid h-11 w-11 place-items-center rounded-full border border-line bg-card text-ink shadow-[var(--shadow-hard-sm)] xl:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t-2 border-line bg-paper px-5 pb-6 xl:hidden">
          <nav className="grid py-2" aria-label="Mobile">
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={go(item.id)}
                className="flex min-h-12 items-center justify-between border-b border-rule text-lg font-semibold text-ink"
              >
                {item.label}
                <span className="h-2 w-2 bg-accent" aria-hidden />
              </a>
            ))}
          </nav>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link href="/fun" onClick={() => setOpen(false)} className="hard-btn">
              <Monitor size={16} />
              Desktop
            </Link>
            <a
              href={resumeHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="hard-btn hard-btn-accent"
            >
              Résumé
              <ArrowDown size={16} />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
