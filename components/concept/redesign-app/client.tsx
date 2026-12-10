"use client";

import { memo, useEffect, useState, type ReactNode } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import { Dialog, DialogClose as RadixClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import useTradingViewWidget from "@/hooks/useTradingViewWidget";
import { fontVariables } from "@/components/concept/fusion-kit/fonts";
import { cx } from "@/components/concept/redesign-app/lib";

type TvLabels = { fullScreen: string; exitFullScreen: string; exitFullScreenHint: string };

/**
 * A TradingView embed in a product card, the same way the app mounts them (useTradingViewWidget, one mount per
 * config). Full screen resizes the same element in place, so the chart and its indicators survive it.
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
      {expanded && <div className="fixed inset-0 z-[59] bg-black/50" onClick={() => setExpanded(false)} aria-hidden="true" />}
      <div className={cx("fa-tv group", expanded && "fa-tv-expanded", className)} style={expanded ? undefined : { height }}>
        {labels && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className={cx("fa-icon absolute end-2 top-2 z-10 bg-white/90 shadow-[0_1px_2px_rgba(0,0,0,0.12)]", !expanded && "opacity-0 group-hover:opacity-100 focus-visible:opacity-100")}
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

/**
 * A dialog in the fusion system. Radix portals it out of the page, so the panel carries the kit's fonts and
 * tokens itself: a white rounded product card on the cobalt mat, with its own close button.
 */
export function FxDialog({ open, onOpenChange, trigger, title, description, hideTitle, closeLabel = "Close", className, children }: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  hideTitle?: boolean;
  closeLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent showCloseButton={false} className={cx("fusion fa-dialog sm:max-w-[440px]", fontVariables, className)}>
        <div className="po-mat">
          <div className="po-card relative p-5">
            <div className={hideTitle ? "sr-only" : "pe-10"}>
              <DialogTitle className="ok-ui-title">{title}</DialogTitle>
              {description ? <DialogDescription className="ok-meta mt-1.5">{description}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
            </div>
            <DialogClose label={closeLabel} />
            {children}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DialogClose({ label }: { label: string }) {
  return (
    <RadixClose className="fa-icon absolute end-3 top-3" aria-label={label}>
      <X />
    </RadixClose>
  );
}
