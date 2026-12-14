"use client";

import { memo, useEffect, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import useTradingViewWidget from "@/hooks/useTradingViewWidget";
import { cx } from "@/components/concept/redesign-app/lib";

type TvLabels = { fullScreen: string; exitFullScreen: string; exitFullScreenHint: string };

/**
 * A TradingView embed, mounted the way the app mounts them (useTradingViewWidget, one mount per config). Full screen
 * resizes the same element in place, so the widget and its state survive it.
 */
export const TvWidget = memo(function TvWidget({ src, config, height, labels, className }: {
  src: string;
  config: Record<string, unknown>;
  height: number;
  labels?: TvLabels;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const ref = useTradingViewWidget(src, { ...config, width: "100%", height: "100%", autosize: true });

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExpanded(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  return (
    <>
      {expanded && <div className="fixed inset-0 z-[59] bg-[color-mix(in_srgb,var(--dark)_50%,transparent)]" onClick={() => setExpanded(false)} aria-hidden="true" />}
      <div className={cx("fa-tv group", expanded && "fa-tv-expanded", className)} style={expanded ? undefined : { height }}>
        {labels && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className={cx("fa-icon absolute end-2 top-2 z-10 bg-[var(--surface)] shadow-[0_0_0_1px_var(--line)]", !expanded && "opacity-0 group-hover:opacity-100 focus-visible:opacity-100")}
            aria-label={expanded ? labels.exitFullScreen : labels.fullScreen}
            title={expanded ? labels.exitFullScreenHint : labels.fullScreen}
          >
            {expanded ? <Minimize2 /> : <Maximize2 />}
          </button>
        )}
        <div ref={ref} className="tradingview-widget-container" style={{ height: "100%", width: "100%" }} />
      </div>
    </>
  );
});
