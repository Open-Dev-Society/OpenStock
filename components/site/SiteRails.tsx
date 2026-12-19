"use client";

// The Partner tier, and only it, in the two margins outside the rails: the most visible sponsor spot on the site. Only
// where the window leaves room for it (from 1400px), and it steps aside while anything marked data-wide (a full-width
// band) passes behind. Narrower, and for the Company tier, the footer carries the sponsors.

import { useEffect, useState } from "react";
import { Button } from "./controls";
import { LINKS } from "./links";
import { OpenSlotTile, SponsorTile, TierTag, openSlots, sponsorsOf } from "./sponsor-bits";

const PARTNERS = sponsorsOf("partner");
const OPEN = openSlots("partner");
// Partners alternate left and right; the open slots fill the shorter side first, left on a tie.
const SIDES = (() => {
  const sides = [0, 1].map((side) => ({ partners: PARTNERS.filter((_, i) => i % 2 === side), open: 0 }));
  for (let i = 0; i < OPEN; i++) {
    const [left, right] = sides.map((each) => each.partners.length + each.open);
    sides[left <= right ? 0 : 1].open++;
  }
  return sides;
})();

export default function SiteRails() {
  const [aside, setAside] = useState(false);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const top = window.innerHeight / 2 - 140;
      const bottom = window.innerHeight / 2 + 140;
      setAside(
        Array.from(document.querySelectorAll("[data-wide]")).some((each) => {
          const box = each.getBoundingClientRect();
          return box.top < bottom && box.bottom > top;
        }),
      );
    };
    const ask = () => {
      if (frame === 0) frame = window.requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);
  return (
    <>
      {SIDES.map(({ partners, open }, side) => (
        <aside
          key={side}
          aria-label={side === 0 ? "Partners" : "More partners"}
          inert={aside}
          className={`fixed top-1/2 z-30 hidden w-[calc(50%-556px)] -translate-y-1/2 px-2 transition-opacity duration-[var(--dur-base)] motion-reduce:transition-none min-[1400px]:block ${side === 0 ? "left-0" : "right-0"} ${aside ? "opacity-0" : "opacity-100"}`}
        >
          <ul className="mx-auto flex max-w-[160px] flex-col gap-2">
            <li className="text-center">
              <TierTag tier="partner" />
            </li>
            {partners.map((each) => (
              <li key={each.slug}>
                <SponsorTile sponsor={each} placement="rail" className="h-16 w-full px-2" />
              </li>
            ))}
            {Array.from({ length: open }, (_, i) => (
              <li key={i}>
                <OpenSlotTile tier="partner" className="h-16 w-full" />
              </li>
            ))}
            <li>
              <Button href={LINKS.sponsorTiers} variant="secondary" size="small" className="w-full !px-1">
                {open > 0 ? "Become a partner" : "Sponsor"}
              </Button>
            </li>
          </ul>
        </aside>
      ))}
    </>
  );
}
