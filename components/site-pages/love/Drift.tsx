"use client";

// The frame around drifting cards: a pause button, stillness off screen, and keyboard focus that can't be lost in the
// movement. The drift itself is CSS (love.module.css); without this component's help it simply runs.

import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";

import { Button } from "@/components/site/controls";
import styles from "./love.module.css";

const Icon = ({ paused }: { readonly paused: boolean }) => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-4">
    <path d={paused ? "M5 3.2v9.6L13 8 5 3.2Z" : "M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z"} />
  </svg>
);

// Tab can land on a card that has drifted out of view. The stage never scrolls, so move that card's own track to the
// point of its loop where the card is in the middle.
function bringIntoView(event: FocusEvent<HTMLElement>) {
  const card = event.target.closest<HTMLElement>("a");
  const track = card?.closest<HTMLElement>("[data-track]");
  const drift = track?.getAnimations().find((each) => each instanceof CSSAnimation);
  if (!card || !track || !drift || !card.matches(":focus-visible")) return;
  const stage = event.currentTarget.getBoundingClientRect();
  const [box, whole] = [card.getBoundingClientRect(), track.getBoundingClientRect()];
  const down = track.dataset.track === "y";
  const rtl = getComputedStyle(track).direction === "rtl";
  const offset = down ? box.top - whole.top : rtl ? whole.right - box.right : box.left - whole.left;
  const [room, size, loop] = down ? [stage.height, box.height, whole.height / 2] : [stage.width, box.width, whole.width / 2];
  // never exactly 0 or the full loop: there the copies stand where the cards were
  const along = Math.min(Math.max(offset - (room - size) / 2, 1), loop - 1) / loop;
  const { delay = 0, duration } = drift.effect!.getComputedTiming();
  // One loop on (the +1): the delay is negative, and before time 0 an animation does nothing
  drift.currentTime = delay + Number(duration) * (1 + (track.dataset.reverse === undefined ? along : 1 - along));
}

export function Drift({ intro, stageClass, children }: { /** beside the pause button */ readonly intro?: ReactNode; readonly stageClass: string; readonly children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (element === null) return;
    const watch = new IntersectionObserver(([entry]) => element.toggleAttribute("data-away", !entry.isIntersecting));
    watch.observe(element);
    return () => watch.disconnect();
  }, []);

  return (
    <div ref={root} data-paused={paused ? "" : undefined} className={styles.drift}>
      <div className="flex flex-wrap items-center justify-between gap-4 px-[var(--cell)] pb-6">
        {intro}
        <Button variant="secondary" onClick={() => setPaused(!paused)} className={styles.toggle}>
          <Icon paused={paused} />
          {paused ? "Play" : "Pause"}
        </Button>
      </div>
      <div onFocus={bringIntoView} className={`${styles.stage} ${stageClass}`}>
        {children}
      </div>
    </div>
  );
}
