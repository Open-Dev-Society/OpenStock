"use client";

import { useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { sponsorHref, type Sponsor, type SponsorPlacement } from "@/lib/sponsors";
import SponsorOffer from "@/components/sponsors/SponsorOffer";
import type { OfferText } from "@/components/sponsors/offer-labels";

type Props = {
    sponsor: Sponsor;
    // Where this link is shown: it rides along in the /go link, so each sponsor's clicks are counted per placement
    placement: SponsorPlacement;
    className?: string;
    style?: CSSProperties;
    title?: string;
    tabIndex?: number;
    // The offer card's words, where the page is translated (useOfferText); English without it
    offerText?: OfferText;
    children: ReactNode;
};

const isUnmodifiedLeftClick = (event: MouseEvent<HTMLAnchorElement>) =>
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

export default function SponsorLink({ sponsor, placement, className, style, title, tabIndex, offerText, children }: Props) {
    const [open, setOpen] = useState(false);
    const hasPerk = !!sponsor.perk;

    const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (!hasPerk || !isUnmodifiedLeftClick(event)) return;
        event.preventDefault();
        setOpen(true);
    };

    return (
        <>
            <a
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
            {hasPerk && <SponsorOffer sponsor={sponsor} placement={placement} open={open} onClose={() => setOpen(false)} text={offerText} />}
        </>
    );
}
