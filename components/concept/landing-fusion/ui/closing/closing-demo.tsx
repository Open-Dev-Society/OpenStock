"use client";

import { useEffect, useRef, useState } from "react";
import { motionGate } from "@/components/concept/landing-fusion/ui/shared/motion-gate";
import { DemoObject } from "@/components/concept/landing-fusion/ui/hero/hero-run";

const QUERIES = ["tesla", "infosys", "ethereum"];

export default function ClosingDemo() {
  const [typed, setTyped] = useState(QUERIES[0]);
  const [cursor, setCursor] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [moving, setMoving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = useRef(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    let alive = true;
    let started = false;
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        let left = ms;
        let last = performance.now();
        const tick = () => {
          if (!alive) return;
          const now = performance.now();
          if (active.current) left -= now - last;
          last = now;
          if (left <= 0) resolve();
          else setTimeout(tick, active.current ? Math.min(left, 100) : 250);
        };
        setTimeout(tick, Math.min(ms, 100));
      });
    const run = async () => {
      setMoving(true);
      setCursor(true);
      setTyped("");
      let i = 0;
      while (alive) {
        const q = QUERIES[i % QUERIES.length];
        for (let c = 1; c <= q.length && alive; c++) {
          setTyped(q.slice(0, c));
          await wait(100);
        }
        await wait(300);
        if (!alive) return;
        setPressed(true);
        await wait(800);
        if (!alive) return;
        setPressed(false);
        await wait(2100);
        for (let c = q.length - 1; c >= 0 && alive; c--) {
          setTyped(q.slice(0, c));
          await wait(50);
        }
        await wait(200);
        i++;
      }
    };
    const begin = () => {
      if (started) return;
      started = true;
      run();
    };
    const motion = motionGate();
    let stop: (() => void) | undefined;
    if (motion?.watch) {
      stop = motion.watch(el, ({ active: a }: { active: boolean }) => {
        active.current = a;
        if (a) begin();
      });
    } else {
      const io = new IntersectionObserver((e) => {
        if (e.some((x) => x.isIntersecting)) {
          begin();
          io.disconnect();
        }
      });
      io.observe(el);
      stop = () => io.disconnect();
    }
    return () => {
      alive = false;
      stop?.();
    };
  }, []);

  return (
    <div ref={ref}>
      <DemoObject typed={typed} cursor={cursor && moving} pressed={pressed} showSfx={pressed || !moving} />
    </div>
  );
}
