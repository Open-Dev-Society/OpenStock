"use client";

import { useEffect, useState } from "react";

/** The time, every fifteen seconds. Undefined on the server and while the page hydrates. */
export function useNow(): Date | undefined {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 15_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}
