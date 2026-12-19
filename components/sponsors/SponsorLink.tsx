"use client";

import { useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { sponsorHref, type Sponsor, type SponsorPlacement } from "@/lib/sponsors";
import SponsorPerkModal from "@/components/sponsors/SponsorPerkModal";
import { useSponsorView } from "@/components/sponsors/sponsor-views";

type Props = {
    sponsor: Sponsor;
    // Where this link is shown: it rides along in the /go link and the view beacon, so each sponsor's views and
    // clicks are counted per placement
    placement: SponsorPlacement;
    className?: string;
    style?: CSSProperties;
    title?: string;
    tabIndex?: number;
    children: ReactNode;
};

const isUnmodifiedLeftClick = (event: MouseEvent<HTMLAnchorElement>) =>
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

export default function SponsorLink({ sponsor, placement, className, style, title, tabIndex, children }: Props) {
    const [open, setOpen] = useState(false);
    const hasPerk = !!sponsor.perk;
    // Counts a view once the link has been half on screen for a second
    const ref = useSponsorView<HTMLAnchorElement>(sponsor.slug, placement);

    const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (!hasPerk || !isUnmodifiedLeftClick(event)) return;
        event.preventDefault();
        setOpen(true);
    };

    return (
        <>
            <a
                ref={ref}
                href={sponsorHref(sponsor, placement)}
                target="_blank"
                rel="noopener sponsored"
                className={className}
                style={style}
                title={title}
                tabIndex={tabIndex}
                onClick={onClick}
            >
                {children}
            </a>
            {hasPerk && <SponsorPerkModal sponsor={sponsor} placement={placement} open={open} onOpenChange={setOpen} />}
        </>
    );
}
