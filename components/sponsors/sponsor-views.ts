"use client";

// Sponsor views: a sponsor link counts one view once it has been at least half on screen for a second, at most
// once per sponsor and placement per visitor per UTC day. One IntersectionObserver watches every link on the
// page, and views that land together go out in a single beacon to /api/sponsor-view.
import { useEffect, useRef } from "react";
import { markViewed, utcDay, VIEWS_STORAGE_KEY } from "@/lib/sponsor-tracking";
import type { SponsorPlacement } from "@/lib/sponsors";

const VISIBLE_MS = 1000;
const BATCH_MS = 100;

type View = { slug: string; placement: SponsorPlacement };
type Target = View & { timer?: ReturnType<typeof setTimeout> };

// Also stands in when localStorage throws (blocked storage): then a view counts once per page load.
const countedThisPage = new Set<string>();
let pending: View[] = [];
let flushTimer: ReturnType<typeof setTimeout> | undefined;

function flush() {
    clearTimeout(flushTimer);
    flushTimer = undefined;
    if (pending.length === 0) return;
    const views = pending;
    pending = [];
    // Fire and forget: a failed or blocked beacon must never get in anyone's way
    try {
        navigator.sendBeacon?.("/api/sponsor-view", JSON.stringify({ views }));
    } catch { /* views are best effort */ }
}

// Counts one view now, unless this sponsor and placement were already counted today. Used directly by the popup,
// which is on screen as soon as it opens. In a background tab the view waits until someone looks.
export function countSponsorView(slug: string, placement: SponsorPlacement) {
    if (document.visibilityState !== "visible") {
        document.addEventListener("visibilitychange", () => countSponsorView(slug, placement), { once: true });
        return;
    }
    const id = `${utcDay()}:${slug}:${placement}`;
    if (countedThisPage.has(id)) return;
    countedThisPage.add(id);

    let stored: string | null = null;
    try { stored = localStorage.getItem(VIEWS_STORAGE_KEY); } catch { /* no storage: the page-load set decides */ }
    const next = markViewed(stored, slug, placement);
    if (next === null) return;
    try { localStorage.setItem(VIEWS_STORAGE_KEY, next); } catch { /* counted for this page load only */ }

    pending.push({ slug, placement });
    flushTimer ??= setTimeout(flush, BATCH_MS);
    // Leaving the page hides it first: send what's queued rather than lose it with the timer
    document.addEventListener("visibilitychange", flush, { once: true });
}

const targets = new Map<Element, Target>();
let observer: IntersectionObserver | undefined;

function stopTimer(target: Target) {
    clearTimeout(target.timer);
    target.timer = undefined;
}

function startTimer(element: Element, target: Target) {
    target.timer = setTimeout(() => {
        // The side rails fade out and go inert, in place, while a full-width band passes behind them: wait for them
        if (element.closest("[inert]")) return startTimer(element, target);
        target.timer = undefined;
        countSponsorView(target.slug, target.placement);
    }, VISIBLE_MS);
}

function onIntersect(entries: IntersectionObserverEntry[]) {
    for (const entry of entries) {
        const target = targets.get(entry.target);
        if (!target) continue;
        // A tab in the background lays out its links too; only count what someone could have seen
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5 || document.visibilityState !== "visible") {
            stopTimer(target);
            continue;
        }
        if (target.timer === undefined) startTimer(entry.target, target);
    }
}

// Leaving the tab restarts every link's second. Coming back, observing again makes the observer report each link's
// current state afresh; links stay watched after counting, so a tab left open overnight counts on the new day.
function onVisibilityChange() {
    const visible = document.visibilityState === "visible";
    for (const [element, target] of targets) {
        stopTimer(target);
        if (!visible) continue;
        observer?.unobserve(element);
        observer?.observe(element);
    }
}

// Starts watching one sponsor link; returns the cleanup for useEffect.
function watchSponsorView(element: Element, slug: string, placement: SponsorPlacement): () => void {
    if (typeof IntersectionObserver === "undefined") return () => {};
    if (!observer) {
        observer = new IntersectionObserver(onIntersect, { threshold: 0.5 });
        document.addEventListener("visibilitychange", onVisibilityChange);
    }
    targets.set(element, { slug, placement });
    observer.observe(element);
    return () => {
        const target = targets.get(element);
        if (target) stopTimer(target);
        targets.delete(element);
        observer?.unobserve(element);
    };
}

// For any sponsor link or card: put the returned ref on the element the visitor sees.
//   const ref = useSponsorView<HTMLAnchorElement>(sponsor.slug, "footer");
//   <a ref={ref} href={sponsorHref(sponsor, "footer")}>…</a>
// SponsorLink already does this.
export function useSponsorView<T extends Element>(slug: string, placement: SponsorPlacement) {
    const ref = useRef<T>(null);
    useEffect(() => (ref.current ? watchSponsorView(ref.current, slug, placement) : undefined), [slug, placement]);
    return ref;
}
