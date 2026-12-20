'use client';
import { useEffect, useRef } from "react";

// Mounts a TradingView embed once per script + config. Size changes (e.g. fullscreen) must not
// re-run this: re-creating the embed wipes indicators the user added.
const useTradingViewWidget = (scriptUrl: string, config: Record<string, unknown>) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const serializedConfig = JSON.stringify(config);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        container.innerHTML = '<div class="tradingview-widget-container__widget" style="width: 100%; height: 100%;"></div>';

        const script = document.createElement("script");
        script.src = scriptUrl;
        script.async = true;
        script.innerHTML = serializedConfig;
        // A tick later: TradingView's script throws if its container is gone by the time it runs, as after React's
        // development double mount
        const timer = window.setTimeout(() => container.appendChild(script));

        return () => {
            window.clearTimeout(timer);
            // Moved out, not removed: a script still loading runs later and throws without a parent to look in
            document.createElement('div').append(...container.childNodes);
        }
    }, [scriptUrl, serializedConfig])

    return containerRef;
}
export default useTradingViewWidget
