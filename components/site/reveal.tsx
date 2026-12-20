"use client";

// The page's one entrance helper: each element enters once, as it first comes into view.

import { createElement, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

/** True once the element has come into view, and from then on. */
export function useInView<Element extends HTMLElement>(margin = "0px 0px -12% 0px"): readonly [RefObject<Element | null>, boolean] {
  const ref = useRef<Element | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (element === null) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setSeen(true);
        watch.disconnect();
      },
      { rootMargin: margin },
    );
    // An observer sees an element as it is clipped. "wipe-up" starts as a strip along its own bottom edge, which can stay
    // off screen while the rest of its box is in view, so its parent stands in for it.
    watch.observe((element.dataset.kind === "wipe-up" && element.parentElement) || element);
    return () => watch.disconnect();
  }, [margin]);
  return [ref, seen];
}

/** True when the visitor asked for less motion (false while the page hydrates). */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);
  return reduced;
}

export type RevealKind = "rise" | "fade" | "from-left" | "from-right" | "wipe-right" | "wipe-left" | "wipe-down" | "wipe-up" | "draw-x" | "draw-y";

/** Text rises, views wipe, lines draw. Stagger siblings with delay, 80 to 100ms apart. */
export function Reveal({ children, kind = "rise", delay = 0, as = "div", className = "", style }: {
  readonly children?: ReactNode;
  readonly kind?: RevealKind;
  readonly delay?: number;
  readonly as?: "div" | "li" | "p" | "span" | "ul" | "tr" | "h2" | "h3";
  readonly className?: string;
  readonly style?: CSSProperties;
}) {
  const [ref, seen] = useInView<HTMLElement>();
  return createElement(
    as,
    { ref, "data-kind": kind, "data-in": seen ? "" : undefined, className: `os-reveal ${className}`, style: delay === 0 ? style : ({ ...style, "--delay": `${delay}ms` } as CSSProperties) },
    children,
  );
}
