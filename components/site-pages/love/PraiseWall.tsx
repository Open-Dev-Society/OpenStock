// In their words: the drifting wall, then every item again as a plain list.

import { Button, TextLink } from "@/components/site/controls";
import { SectionDivider, SectionHeading } from "@/components/site/frame";
import { Reveal } from "@/components/site/reveal";
import { dealTracks, praiseCards, type PraiseCardData } from "@/lib/praise-cards";
import { PRAISE } from "@/lib/praise";
import { Drift } from "./Drift";
import styles from "./love.module.css";
import { Thumbnail, Track, Who, Words } from "./PraiseCard";
import { FEW } from "./few";
import { PraiseList } from "./PraiseList";
import { ADD_PRAISE_URL, SHARE_URL } from "./share";

// Neighbours run opposite ways, each at its own pace. Seven cards, 270px or so each, outlast the tallest
// stage (1000px) and one card more, so no card is on screen twice in its column.
const SECONDS = [9, 11, 10, 12];
const CARDS_PER_COLUMN = 7;

const Row = ({ card, early, earlyOfKind }: { readonly card: PraiseCardData; /** among the first few of all, or of its kind */ readonly early: boolean; readonly earlyOfKind: boolean }) => (
  <li data-group={card.group} data-early={early ? "" : undefined} data-early-of-kind={earlyOfKind ? "" : undefined} className="os-rule-b">
    <a href={card.href} rel="noopener" className="os-row-hover grid -outline-offset-2! active:bg-[var(--tint-strong)] min-[768px]:grid-cols-12">
      <span className="block px-[var(--cell)] pt-5 min-[768px]:col-span-4 min-[768px]:pb-5">
        <Who card={card} />
      </span>
      <span className="flex min-w-0 flex-col gap-4 px-[var(--cell)] pb-5 pt-4 min-[768px]:col-span-8 min-[768px]:border-s min-[768px]:border-[var(--line)] min-[768px]:pt-5">
        {card.group === "video" && <Thumbnail card={card} className="w-full max-w-60 rounded-[var(--radius-card)]" />}
        <Words card={card} />
      </span>
    </a>
  </li>
);

export async function PraiseWall({ index, total }: { readonly index: number; readonly total: number }) {
  const cards = await praiseCards(PRAISE);
  const kind = (group: PraiseCardData["group"]) => cards.filter((card) => card.group === group);
  return (
    <section className="os-section">
      <SectionDivider index={index} total={total} label="In their words" />
      <div className="os-container os-rule-b mb-8 grid min-[996px]:mb-12 min-[996px]:grid-cols-12">
        <div className="px-[var(--cell)] pb-4 pt-10 min-[996px]:col-span-8 min-[996px]:py-16">
          <SectionHeading accent="OpenStock." className="pb-2">
            What people say about
          </SectionHeading>
        </div>
        <div className="px-[var(--cell)] pb-10 min-[996px]:col-span-4 min-[996px]:flex min-[996px]:items-center min-[996px]:border-s min-[996px]:border-[var(--line)] min-[996px]:py-16">
          <Reveal as="p" delay={90} className="os-read">
            <b>Posts, videos and write-ups</b> from people who found it, used it and told others.
          </Reveal>
        </div>
      </div>

      <div className="os-container pb-8 min-[996px]:pb-12">
        <Drift
          stageClass={styles.wall}
          intro={
            <p className="os-mono text-[var(--muted)]">
              Every card opens the original. <TextLink href="#all-praise" inline>Read them as a list</TextLink>
            </p>
          }
        >
          {dealTracks(cards, SECONDS.length, CARDS_PER_COLUMN).map((column, i) => (
            <Track key={i} cards={column} axis="y" reverse={i % 2 === 1} seconds={SECONDS[i]} start={i * 0.13} lines={9} />
          ))}
        </Drift>
      </div>

      <div id="all-praise">
        <PraiseList counts={{ all: cards.length, post: kind("post").length, article: kind("article").length, video: kind("video").length }}>
          {cards.map((card, i) => (
            <Row key={card.key} card={card} early={i < FEW} earlyOfKind={kind(card.group).indexOf(card) < FEW} />
          ))}
        </PraiseList>
      </div>

      <div className="os-container os-cell os-rule-b flex flex-col items-start gap-6 py-8 min-[768px]:flex-row min-[768px]:items-center min-[768px]:justify-between">
        <Reveal as="p" className="os-read">
          <b>Made something about OpenStock?</b>{" "}
          <TextLink href={ADD_PRAISE_URL} inline>
            Add it to this page
          </TextLink>
          .
        </Reveal>
        <Button href={SHARE_URL} variant="secondary" className="shrink-0">
          Post about OpenStock
        </Button>
      </div>
    </section>
  );
}
