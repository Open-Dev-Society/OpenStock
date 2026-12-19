"use client";

// The ruled hour: one plan's refreshes as marks with the moment being read, and the minute scale both plans share.

import type { PointerEvent } from "react";

export const HOUR = 3600;

const comb = (count: number) => Array.from({ length: count }, (_, x) => `M${x} 0V1`).join("");
const MARKS = comb(240);
const MINUTES = comb(60);

/** "47 min 10 s" */
export const spell = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  return minutes === 0 ? `${seconds} s` : `${minutes} min ${seconds % 60} s`;
};

export function HourStrip({ every, at, onRead, strong, className = "" }: {
  /** Seconds between two refreshes: 3600 or 15. */
  readonly every: number;
  /** The second of the hour being read. */
  readonly at: number;
  readonly onRead: (second: number) => void;
  /** The chosen plan's hour: its marks at full strength. */
  readonly strong: boolean;
  readonly className?: string;
}) {
  const last = at - (at % every);
  const left = last / HOUR;
  const right = at / HOUR;

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const along = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    onRead(Math.min(HOUR - 1, Math.round(along * HOUR)));
  };

  return (
    <div aria-hidden="true" onPointerMove={follow} onPointerDown={follow} className={`relative cursor-crosshair touch-pan-y select-none overflow-hidden ${className}`}>
      {/* From the last refresh to the moment being read: how old the price is */}
      <div className="absolute inset-0 origin-left bg-[var(--tint)]" style={{ transform: `translateX(${left * 100}%) scaleX(${right - left})` }} />
      {every < HOUR && (
        <div key={String(strong)} className={`absolute inset-0 ${strong ? "os-wipe-right" : ""}`}>
          <svg viewBox="0 0 240 1" preserveAspectRatio="none" className={`absolute inset-0 size-full ${strong ? "opacity-90" : "opacity-50"}`}>
            <path d={MARKS} stroke="var(--accent)" vectorEffect="non-scaling-stroke" className="[stroke-width:0.5px] min-[768px]:[stroke-width:1px]" />
          </svg>
        </div>
      )}
      <div className="absolute inset-y-0 w-[3px] bg-[var(--accent)]" style={{ left: `${left * 100}%` }} />
      <div className="absolute inset-y-0 w-px bg-[var(--ink)]" style={{ left: `${right * 100}%` }}>
        <span className={`os-mono absolute bottom-3 whitespace-nowrap rounded-[var(--radius-chip)] bg-[var(--ink)] px-3 py-1 text-[var(--paper)] ${right > 0.5 ? "right-2" : "left-2"}`}>
          {at === last ? "Just refreshed" : `Price ${spell(at - last)} old`}
        </span>
      </div>
    </div>
  );
}

/** 0 to 60 minutes, under both hours. */
export function HourRuler() {
  return (
    <div aria-hidden="true" className="os-mono relative h-10 text-[var(--muted)]">
      <svg viewBox="0 0 60 1" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-1.5 w-full">
        <path d={MINUTES} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
      </svg>
      {[0, 10, 20, 30, 40, 50].map((minute) => (
        <span key={minute} className={`absolute bottom-1.5 ${minute === 0 ? "pl-2" : "-translate-x-1/2"}`} style={{ left: `${(minute / 60) * 100}%` }}>
          {minute}
        </span>
      ))}
      <span className="absolute bottom-1.5 right-2">
        60<span className="max-sm:hidden"> min</span>
      </span>
    </div>
  );
}
