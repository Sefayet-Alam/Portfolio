"use client";

import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
 * Motion primitives for the home page. All use transform/opacity only,
 * run in a layout effect (no flash of unstyled content on hydration) and
 * do nothing under prefers-reduced-motion, so content is always visible.
 */

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useGsap(
  setup: (root: HTMLElement) => void,
  deps: unknown[] = [],
) {
  const ref = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => setup(root), root);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

type BaseProps = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
};

/**
 * Reveal: children marked with [data-reveal] rise and fade in as the block
 * enters the viewport, staggered. Without markers, the block itself reveals.
 */
export function Reveal({
  as: Tag = "div",
  className,
  children,
  y = 28,
  stagger = 0.08,
  start = "top 82%",
  id,
}: BaseProps & { y?: number; stagger?: number; start?: string; id?: string }) {
  const ref = useGsap((root) => {
    const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
    const targets = items.length ? Array.from(items) : [root];
    gsap.from(targets, {
      y,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      stagger,
      scrollTrigger: { trigger: root, start, once: true },
    });
  });
  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  );
}

/**
 * Rise: masked line reveal. Each [data-line] child slides up from below a
 * clip. Plays on mount (hero) or on scroll when `onScroll` is set.
 */
export function Rise({
  as: Tag = "div",
  className,
  children,
  delay = 0.1,
  onScroll = false,
}: BaseProps & { delay?: number; onScroll?: boolean }) {
  const ref = useGsap((root) => {
    const lines = root.querySelectorAll<HTMLElement>("[data-line] > *");
    gsap.from(lines, {
      yPercent: 110,
      rotate: 2,
      duration: 1.05,
      ease: "power4.out",
      stagger: 0.09,
      delay,
      scrollTrigger: onScroll ? { trigger: root, start: "top 85%", once: true } : undefined,
    });
  });
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

/** One masked line for <Rise>. */
export function Line({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span data-line className={`block overflow-hidden pb-[0.06em] ${className ?? ""}`}>
      <span className="block will-change-transform">{children}</span>
    </span>
  );
}

/**
 * ScrubText: paragraph words go from faint to full opacity as the reader
 * scrolls through the block.
 */
export function ScrubText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useGsap((root) => {
    const words = root.querySelectorAll<HTMLElement>("[data-word]");
    gsap.fromTo(
      words,
      { opacity: 0.16 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.05,
        scrollTrigger: { trigger: root, start: "top 80%", end: "bottom 55%", scrub: 0.6 },
      },
    );
  }, [text]);
  return (
    <p ref={ref as React.RefObject<HTMLParagraphElement>} className={className}>
      {text.split(/(\s+)/).map((word, index) =>
        /\s+/.test(word) ? (
          word
        ) : (
          <span key={index} data-word>
            {word}
          </span>
        ),
      )}
    </p>
  );
}

/** ScaleIn: media grows from 0.88 to 1 while entering, scrubbed. */
export function ScaleIn({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useGsap((root) => {
    gsap.fromTo(
      root,
      { scale: 0.88, opacity: 0.4 },
      {
        scale: 1,
        opacity: 1,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top 95%", end: "top 45%", scrub: 0.5 },
      },
    );
  });
  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} className={className}>
      {children}
    </div>
  );
}
