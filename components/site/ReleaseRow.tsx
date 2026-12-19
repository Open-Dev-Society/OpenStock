import Link from "next/link";
import { LATEST_RELEASE } from "@/lib/changelog";
import { Mark } from "./frame";
import { LINKS } from "./links";

/**
 * The latest release, on one line above the navigation: it changes by itself with the next entry in lib/changelog.ts.
 * It scrolls away with the page, so nothing that sticks under the navigation has to know about it. The notes are English
 * in every locale (dir=auto clips them at their own end on the Arabic page); translated pages pass the labels.
 */
export function ReleaseRow({ labels = { new: "New", seeWhatsNew: "See what’s new" } }: { readonly labels?: { readonly new: string; readonly seeWhatsNew: string } }) {
  return (
    <div className="border-b border-[var(--line)]">
      <div className="os-container">
        <Mark className="-bottom-[7px] -left-1.5 z-[51]" />
        <Mark className="-bottom-[7px] -right-1.5 z-[51]" />
        <Link href={LINKS.changelog} className="os-label group flex h-10 items-center gap-3 px-[var(--cell)] -outline-offset-2!">
          <span className="os-mono shrink-0 text-[var(--accent)]">{labels.new}</span>
          <span dir="auto" className="min-w-0 flex-1 truncate rtl:text-right">
            <span className="font-medium">{LATEST_RELEASE.title}</span>
            <span className="ms-3 text-[var(--muted)] max-[995px]:hidden">{LATEST_RELEASE.summary}</span>
          </span>
          <span className="shrink-0 text-[var(--accent)] underline-offset-4 group-hover:underline">{labels.seeWhatsNew}</span>
        </Link>
      </div>
    </div>
  );
}
