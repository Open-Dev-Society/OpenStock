"use client";

// One TradingView mini chart in a box its parent sizes, so nothing moves when it arrives. It mounts as it nears the
// screen. Behind it lies the chart's own frame, drawn here: that is what shows while it loads, or if it is blocked.

import { useEffect, useRef, useState } from "react";
import { useInView } from "@/components/site/reveal";
import useTradingViewWidget from "@/hooks/useTradingViewWidget";

const SCRIPT = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";
export type Range = "1M" | "12M" | "60M";

function Embed({ symbol, range }: { readonly symbol: string; readonly range: Range }) {
  const ref = useTradingViewWidget(SCRIPT, {
    symbol,
    locale: "en",
    dateRange: range,
    colorTheme: "dark",
    isTransparent: true,
    autosize: true,
    width: "100%",
    height: "100%",
    // the site's accent; TradingView can't read CSS variables
    trendLineColor: "#47d9bb",
    underLineColor: "rgba(71, 217, 187, 0.14)",
    underLineBottomColor: "rgba(71, 217, 187, 0)",
  });
  return <div ref={ref} className="tradingview-widget-container size-full" />;
}

export default function LiveChart({ symbol, name, range = "1M", className = "" }: { readonly symbol: string; readonly name: string; readonly range?: Range; readonly className?: string }) {
  const [near, mount] = useInView<HTMLDivElement>("200px 0px 200px 0px");
  const embed = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const key = `${symbol}${range}`;

  // A frame's load event doesn't bubble: catch it on the way down. The chart paints a moment after its page loads.
  useEffect(() => {
    const box = embed.current;
    if (box === null) return;
    setShown(false);
    let timer = 0;
    const loaded = (event: Event) => {
      if (event.target instanceof HTMLIFrameElement) timer = window.setTimeout(() => setShown(true), 500);
    };
    box.addEventListener("load", loaded, true);
    return () => {
      window.clearTimeout(timer);
      box.removeEventListener("load", loaded, true);
    };
  }, [key, mount]);

  return (
    <div ref={near} role="group" aria-label={`${name}, chart by TradingView`} className={`relative overflow-hidden ${className}`}>
      <div aria-hidden={shown} className={`absolute inset-0 flex flex-col justify-between p-4 transition-opacity duration-[var(--dur-base)] motion-reduce:transition-none ${shown ? "opacity-0" : ""}`}>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          {[40, 60, 80].map((y) => (
            <path key={y} d={`M0 ${y}H100`} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <p className="os-label relative font-medium">{name}</p>
        <p className="os-mono relative text-[var(--muted)]">{symbol}</p>
      </div>
      <div ref={embed} className={`absolute inset-0 transition-opacity duration-[var(--dur-base)] motion-reduce:transition-none ${shown ? "" : "opacity-0"}`}>
        {mount && <Embed key={key} symbol={symbol} range={range} />}
      </div>
    </div>
  );
}
