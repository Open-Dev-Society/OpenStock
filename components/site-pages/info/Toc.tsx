"use client";

import { useEffect, useState } from "react";
import { CARD, Plus } from "@/components/site-pages/info/parts";

export type TocItem = { id: string; label: string; meta?: string };

const LINK =
  "relative flex min-h-[36px] items-baseline gap-[10px] py-[6px] pe-[12px] ps-[14px] font-[family-name:var(--font-text)] text-[14px] leading-[20px] text-[var(--muted)] transition-colors duration-150 " +
  "before:absolute before:inset-y-[8px] before:start-0 before:w-[2px] before:rounded-full before:content-[''] before:transition-colors " +
  "hover:bg-[var(--panel-fill)] hover:text-[var(--ink)] aria-[current=true]:text-[var(--ink)] aria-[current=true]:before:bg-[var(--accent)] motion-reduce:transition-none";

/**
 * "On this page": a sticky square rail beside the text on wide screens, a collapsible row above it on narrow ones.
 * The section in view is marked (aria-current) as you scroll; without JS the links still work.
 */
export default function Toc({ items, title = "On this page" }: { items: TocItem[]; title?: string }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    // The section in view is the last one whose top has passed a line a little under the header
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = items[0]?.id;
      for (const i of items) {
        const el = document.getElementById(i.id);
        if (el && el.getBoundingClientRect().top <= 140) current = i.id;
      }
      // At the very bottom the last section can't scroll up to the line: mark it anyway
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = items[items.length - 1]?.id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  const list = (
    <ul className="flex flex-col">
      {items.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined} className={LINK}>
            <span className="min-w-0">{i.label}</span>
            {i.meta && <span className="ok-axis ok-num ms-auto shrink-0">{i.meta}</span>}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <nav aria-label={title} className={`sticky top-[88px] z-[2] hidden max-h-[calc(100dvh-112px)] overflow-y-auto ${CARD} bg-[var(--bg)] py-[12px] lg:block`}>
        <p className="ok-chip px-[14px] pb-[8px]">{title}</p>
        {list}
      </nav>
      <details className={`ok-faq relative z-[2] overflow-hidden ${CARD} bg-[var(--bg)] lg:hidden`}>
        <summary className="flex min-h-[52px] items-center justify-between gap-[16px] px-[20px]">
          <span className="ok-chip !text-[var(--ink)]">{title}</span>
          <Plus className="size-[22px]" />
        </summary>
        <nav aria-label={`${title} (menu)`} className="border-t border-[var(--hairline-strong)] py-[8px]">
          {list}
        </nav>
      </details>
    </>
  );
}
