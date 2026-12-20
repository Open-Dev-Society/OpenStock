'use client';

import Link from "next/link";
import { Check } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Release } from "@/lib/changelog";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = { new: 'New', seeWhatsNew: 'See what’s new', fullChangelog: 'Read the full changelog' };

// Always shows the latest release. The whole strip opens a short summary; the full history is on /changelog.
// The public header's ReleaseRow in the app: the same line and type, opening the summary instead of leaving the workspace.
// The release notes stay English. The marketing layout has no intl provider, so translated chrome comes in as `labels`.
// `release` comes from the server layout, so the rest of the changelog never reaches the browser.
export type BannerRelease = Pick<Release, 'date' | 'title' | 'summary' | 'highlights'>;

export default function UpdateBanner({ release, className, labels = DEFAULT_LABELS }: { release: BannerRelease; className?: string; labels?: typeof DEFAULT_LABELS }) {
    return (
        <Dialog>
            <DialogTrigger
                className={cn(
                    'ruled group flex h-10 items-center gap-3 text-start text-[13px] -outline-offset-2',
                    className,
                )}
            >
                <span className="mono shrink-0 text-brand-ink">{labels.new}</span>
                {/* The notes are English in every locale: dir=auto clips them at their own end on the Arabic page */}
                <span dir="auto" className="min-w-0 flex-1 truncate rtl:text-right">
                    <span className="font-medium text-foreground">{release.title}</span>
                    <span className="ms-3 text-muted-foreground max-lg:hidden">{release.summary}</span>
                </span>
                <span className="shrink-0 text-brand-ink underline-offset-4 group-hover:underline">{labels.seeWhatsNew}</span>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
                <div>
                    <p className="kicker text-brand-ink">{release.date}</p>
                    <DialogTitle className="mt-1.5 text-[22px] font-medium tracking-[-0.022em]">{release.title}</DialogTitle>
                    <DialogDescription className="mt-1 text-[14px] text-muted-foreground">{release.summary}.</DialogDescription>
                </div>
                <ul className="flex flex-col gap-2.5 text-[14px] leading-relaxed">
                    {(release.highlights ?? []).map((item) => (
                        <li key={item} className="flex gap-2.5">
                            <Check className="mt-1 size-4 flex-none text-brand-ink" />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
                {/* Closes the modal too: the banner stays mounted across navigations */}
                <DialogClose asChild>
                    <Link href="/changelog" className="btn btn-primary h-10 w-full">
                        {labels.fullChangelog}
                    </Link>
                </DialogClose>
            </DialogContent>
        </Dialog>
    );
}
