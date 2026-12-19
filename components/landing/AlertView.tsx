"use client";

// The alert: a price line is drawn until it crosses its 200-day average; the email drops from the crossing. The line is
// an invented example and says so: it has no figures, and it is nobody's price.

import { useEffect, useRef, useState } from "react";

import { Button, TextLink } from "@/components/site/controls";
import { useInView } from "@/components/site/reveal";
import { ViewBar } from "./ViewBar";

// Heights in per cent from the top of the chart. The price meets the average exactly at CROSS_AT.
const LINE = [38, 41, 40, 46, 44, 50, 55, 53, 60, 66, 63, 70, 76, 73, 79, 84, 80, 82, 76, 78, 71, 73, 66, 61, 64, 52, 43, 46, 38, 40, 33, 29, 32, 25, 27, 20];
const MEAN = LINE.map((_, index) => 40 + index * 0.48);
const CROSS_AT = 25;
const draw = (line: ReadonlyArray<number>) => line.map((value, index) => `${index === 0 ? "M" : "L"}${((index / (line.length - 1)) * 100).toFixed(2)} ${value.toFixed(2)}`).join("");
const PRICE = draw(LINE);
const AVERAGE = draw(MEAN);
const crossX = (CROSS_AT / (LINE.length - 1)) * 100;
const crossY = LINE[CROSS_AT];

const WAIT = 400; // the view's own wipe
const DRAW = 1900; // to the crossing
const AT_CROSSING = `inset(0 ${(100 - crossX).toFixed(2)}% 0 0)`;

type Phase = "waiting" | "drawing" | "crossed";

export function AlertView({ active }: { readonly active: boolean }) {
  // The finished picture is what the server sends, and what reduced motion keeps.
  const [phase, setPhase] = useState<Phase>("crossed");
  const [chart, seen] = useInView<HTMLDivElement>("0px 0px -35% 0px");
  const line = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const played = useRef(false);

  const play = (wait: number) => {
    played.current = true;
    window.clearTimeout(timer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setPhase("crossed");
    setPhase("drawing");
    line.current?.getAnimations().forEach((each) => each.cancel());
    const cross = () => {
      window.clearTimeout(timer.current);
      setPhase("crossed");
      line.current?.animate([{ clipPath: AT_CROSSING }, { clipPath: "inset(0 0% 0 0)" }], { duration: 1000, delay: 500, easing: "ease-out", fill: "backwards" });
    };
    const drawing = line.current?.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: AT_CROSSING }], { duration: DRAW, delay: wait, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "backwards" });
    // The line reaching the average sends the email; the timer is there for a browser that holds the drawing back.
    if (drawing) drawing.onfinish = cross;
    timer.current = window.setTimeout(() => {
      if (drawing) drawing.onfinish = null;
      cross();
    }, wait + DRAW + 100);
  };

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPhase("waiting");
    return () => window.clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    if (played.current) return;
    if (window.matchMedia("(min-width: 996px)").matches ? active : seen) play(WAIT);
  }, [active, seen]);

  const crossed = phase === "crossed";
  return (
    <div className="os-view flex h-full flex-col">
      <ViewBar left="Alerts / Example">
        <Button variant="secondary" size="small" disabled={!crossed} onClick={() => play(0)} className="-mr-3 !bg-[var(--control)] font-[family-name:var(--font-body)]">
          Draw it again
        </Button>
      </ViewBar>

      <div
        ref={chart}
        role="img"
        aria-label="An example: a price runs under its 200-day average, then crosses above it, and an email is sent."
        className="relative min-h-72 flex-1 min-[996px]:min-h-0"
      >
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          {[25, 50, 75].map((y) => (
            <path key={y} d={`M0 ${y}H100`} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={AVERAGE} fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        </svg>
        <div ref={line} className="absolute inset-0" style={{ clipPath: { waiting: "inset(0 100% 0 0)", drawing: AT_CROSSING, crossed: "inset(0 0% 0 0)" }[phase] }}>
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            <path d={`${PRICE}V100H0Z`} fill="var(--tint)" />
            <path d={PRICE} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>

        <p aria-hidden="true" className="os-mono absolute left-[var(--cell)] top-4 flex flex-wrap gap-x-6">
          <span className="flex items-center gap-2">
            <span className="w-4 border-t-2 border-[var(--accent)]" />
            Price
          </span>
          <span className="flex items-center gap-2">
            <span className="w-4 border-t-2 border-dashed border-[var(--ink)]" />
            200-day average
          </span>
        </p>

        {/* The crossing, and the line the email hangs from */}
        <div aria-hidden="true" className="absolute bottom-0" style={{ left: `${crossX}%`, top: `${crossY}%` }}>
          <span className={`absolute inset-y-0 -left-px w-0.5 origin-top bg-[var(--ink)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${crossed ? "" : "scale-y-0"}`} />
          <span className={`absolute -left-1.5 -top-1.5 size-3 rounded-[var(--radius-pill)] bg-[var(--ink)] transition-[opacity,transform] duration-[var(--dur-base)] ease-[var(--ease-spring)] motion-reduce:transition-none ${crossed ? "" : "scale-50 opacity-0"}`} />
          <span className={`os-mono absolute -top-8 right-3 whitespace-nowrap transition-opacity duration-[var(--dur-base)] motion-reduce:transition-none ${crossed ? "" : "opacity-0"}`}>
            Crossed
          </span>
        </div>
      </div>

      <div className="grid shrink-0 border-t border-[var(--line)] min-[996px]:grid-cols-2">
        <div className="flex flex-col justify-between gap-6 p-[var(--cell)]">
          <p className="os-h4 max-sm:!text-[18px] max-sm:!leading-6">Tell me when it goes above its 200-day average.</p>
          <p className="os-desc">
            Checked every five minutes, with{" "}
            <TextLink href="#freshness" inline>
              OpenStock Cloud or self-hosting
            </TextLink>
            . Cloud is coming soon.
          </p>
        </div>
        <div className="relative max-[995px]:order-first max-[995px]:border-b max-[995px]:border-[var(--line)] min-[996px]:border-l min-[996px]:border-[var(--line)]">
          <p aria-hidden="true" className="os-label absolute left-[var(--cell)] top-[var(--cell)] text-[var(--muted)]">
            No email yet. Still under the average.
          </p>
          <div
            className={`relative flex h-full flex-col gap-3 bg-[var(--surface)] p-[var(--cell)] text-[var(--ink)] motion-reduce:transition-none ${
              crossed ? "transition-[clip-path] delay-200 duration-[var(--dur-long)] ease-[var(--ease-out)] [clip-path:inset(0)]" : "invisible [clip-path:inset(0_0_100%_0)]"
            }`}
          >
            <p className="os-mono flex justify-between gap-4">
              <span>OpenStock to you</span>
              <span>Just now</span>
            </p>
            <p className="text-[18px] font-medium leading-6">It crossed above its 200-day average</p>
            <p className="os-desc">The email names the company, its price and the average, and links to its page.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
