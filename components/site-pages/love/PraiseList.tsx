"use client";

// Filters the plain list. The rows come from the server as children, so all of them are there without JavaScript.

import { useState, type ReactNode } from "react";

import { Segmented } from "@/components/site/controls";
import type { PraiseGroup } from "@/lib/praise-cards";
import styles from "./love.module.css";

type Show = "all" | PraiseGroup;

export function PraiseList({ counts, children }: { readonly counts: Record<Show, number>; readonly children: ReactNode }) {
  const [show, setShow] = useState<Show>("all");
  const options = ([["all", "All"], ["post", "Posts"], ["article", "Articles"], ["video", "Videos"]] as const).filter(([value]) => counts[value] > 0);
  return (
    <>
      <div className="os-container os-cell os-rule-t os-rule-b flex flex-wrap items-center justify-between gap-4">
        <Segmented label="Show" value={show} onChange={setShow} options={options.map(([value, label]) => ({ value, label }))} />
        <p role="status" className="os-mono text-[var(--muted)]">
          {show === "all" ? `${counts.all} in all` : `${counts[show]} of ${counts.all}`}
        </p>
      </div>
      <ul data-show={show} className={`os-container ${styles.list}`}>
        {children}
      </ul>
    </>
  );
}
