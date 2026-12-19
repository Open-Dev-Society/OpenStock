"use client";

// Filters the plain list and opens the rest of it. The rows come from the server as children, so all of them are there
// without JavaScript.

import { useRef, useState, type ReactNode } from "react";

import { Segmented } from "@/components/site/controls";
import type { PraiseGroup } from "@/lib/praise-cards";
import { FEW } from "./few";
import styles from "./love.module.css";

type Show = "all" | PraiseGroup;

export function PraiseList({ counts, children }: { readonly counts: Record<Show, number>; readonly children: ReactNode }) {
  const [show, setShow] = useState<Show>("all");
  const [open, setOpen] = useState(false);
  const more = useRef<HTMLButtonElement>(null);
  const options = ([["all", "All"], ["post", "Posts"], ["article", "Articles"], ["video", "Videos"]] as const).filter(([value]) => counts[value] > 0);

  const toggle = () => {
    setOpen(!open);
    // Closing takes away the rows above the button: stay with it
    if (open) requestAnimationFrame(() => more.current?.scrollIntoView({ block: "center", behavior: "instant" }));
  };

  return (
    <>
      <div className="os-container os-cell os-rule-t os-rule-b flex flex-wrap items-center justify-between gap-4">
        <Segmented
          label="Show"
          value={show}
          onChange={(next) => {
            setShow(next);
            setOpen(false);
          }}
          options={options.map(([value, label]) => ({ value, label }))}
        />
        <p role="status" className="os-mono text-[var(--muted)]">
          {show === "all" ? `${counts.all} in all` : `${counts[show]} of ${counts.all}`}
        </p>
      </div>
      <ul id="praise-rows" data-show={show} data-few={open ? undefined : ""} className={`os-container ${styles.list}`}>
        {children}
      </ul>
      {counts[show] > FEW && (
        <div className={`os-container os-cell os-rule-b ${styles.more}`}>
          <button ref={more} type="button" aria-expanded={open} aria-controls="praise-rows" onClick={toggle} className="os-btn os-btn--secondary">
            {open ? "Show fewer" : `Show all ${counts[show]}`}
          </button>
        </div>
      )}
    </>
  );
}
