"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motionGate } from "@/components/concept/landing-fusion/ui/shared/motion-gate";

/* Mounts a heavy visual once it is first near the screen (and the page's motion
   gate says active), then keeps it mounted. */
export default function LazyMount({
  children,
  className = "",
  fallback = null,
}: {
  children: ReactNode;
  className?: string;
  fallback?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || on) return;
    const motion = motionGate();
    if (motion?.watch) {
      // declared first: watch may call back before it returns
      let stop: (() => void) | undefined = undefined;
      stop = motion.watch(el, ({ active }: { active: boolean }) => {
        if (active) {
          setOn(true);
          stop?.();
        }
      });
      return () => stop?.();
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setOn(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [on]);

  return (
    <div ref={ref} className={className}>
      {on ? children : fallback}
    </div>
  );
}
