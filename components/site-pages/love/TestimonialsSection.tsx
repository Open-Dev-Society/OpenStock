// The landing page's testimonials: two rows drifting past each other inside the rails.
//
//   <TestimonialsSection index={4} total={8} />

import { Button } from "@/components/site/controls";
import { SectionDivider, SectionHeading } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { Reveal } from "@/components/site/reveal";
import { dealTracks, praiseCards } from "@/lib/praise-cards";
import { FEATURED } from "@/lib/praise";
import { REGISTERED_USERS } from "@/lib/sponsors";
import { Drift } from "./Drift";
import styles from "./love.module.css";
import { Track } from "./PraiseCard";

// Six cards of 316px or more outlast the 1112px between the rails
const CARDS_PER_ROW = 6;

export async function TestimonialsSection({ index, total }: { readonly index: number; readonly total: number }) {
  // English first, so each row opens on words most visitors can read as they were written
  const cards = (await praiseCards(FEATURED)).sort((a, b) => Number(!!a.translation) - Number(!!b.translation));
  return (
    <section className="os-section">
      <SectionDivider index={index} total={total} label="In their words" />
      <div className="os-container">
        <div className="os-head flex flex-col items-start gap-6 min-[996px]:flex-row min-[996px]:items-end min-[996px]:justify-between">
          <SectionHeading accent="tell others about it." className="max-w-[640px] pb-2">
            People use it, then
          </SectionHeading>
          <Reveal as="p" delay={90} className="os-read max-w-[400px]">
            <b>{REGISTERED_USERS} registered users,</b> and these are some of the people who wrote about it.
          </Reveal>
        </div>
        <Drift
          stageClass={styles.rows}
          intro={
            <Button href={LINKS.love} variant="secondary">
              See the wall of love
            </Button>
          }
        >
          {dealTracks(cards, 2, CARDS_PER_ROW).map((row, i) => (
            <Track key={i} cards={row} axis="x" reverse={i === 1} seconds={i === 1 ? 13 : 11} start={i === 1 ? 0 : 0.96} lines={5} />
          ))}
        </Drift>
      </div>
    </section>
  );
}
