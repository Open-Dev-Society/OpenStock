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
    flushTimer = undefined;
    const views = pending;
    pending = [];
    // Fire and forget: a failed or blocked beacon must never get in anyone's way
    try {
        navigator.sendBeacon?.("/api/sponsor-view", JSON.stringify({ views }));
    } catch { /* views are best effort */ }
}

// Counts one view now, unless this sponsor and placement were already counted today. Used directly by the popup,
// which is on screen as soon as it opens.
export function countSponsorView(slug: string, placement: SponsorPlacement) {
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
}

const targets = new Map<Element, Target>();
let observer: IntersectionObserver | undefined;

function stopTimer(target: Target) {
    clearTimeout(target.timer);
    target.timer = undefined;
}

function onIntersect(entries: IntersectionObserverEntry[]) {
    for (const entry of entries) {
        const element = entry.target;
        const target = targets.get(element);
        if (!target) continue;
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5) {
            stopTimer(target);
            continue;
        }
        target.timer ??= setTimeout(() => {
            target.timer = undefined;
            // A tab opened in the background lays out its links too; only count what someone could have seen
            if (document.visibilityState !== "visible") return;
            countSponsorView(target.slug, target.placement);
            targets.delete(element);
            observer?.unobserve(element);
        }, VISIBLE_MS);
    }
}

// Coming back to the tab: observing again makes the observer report every link's current state afresh
function onVisibilityChange() {
    if (document.visibilityState !== "visible" || !observer) return;
    for (const element of targets.keys()) {
        observer.unobserve(element);
        observer.observe(element);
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
