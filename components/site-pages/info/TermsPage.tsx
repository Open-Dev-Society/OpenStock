import { Check, TriangleAlert, X } from "lucide-react";
import Pair from "@/components/site/Pair";
import RailSection from "@/components/site/RailSection";
import { Accent, Board, Heading } from "@/components/site/primitives";
import { ANCHOR, HeroText, LINK, PROSE, RULE, SectionHead, WithToc } from "@/components/site-pages/info/parts";
import Toc from "@/components/site-pages/info/Toc";

// /terms: the investment disclaimer (#disclaimer), our promise, community rules and who to ask.

const PROMISES = [
  "Core features will remain free forever.",
  "We will never sell your personal data.",
  "Terms changes will be discussed openly.",
  "You own your watchlists and analysis.",
];

const RULES = {
  do: ["Share knowledge freely", "Use the API for personal projects", "Respect other members"],
  dont: ["Scrape data excessively", "Share API keys", "Use OpenStock for high-frequency trading"],
};

const TOC = [
  { id: "disclaimer", label: "Investment disclaimer" },
  { id: "promise", label: "Our promise" },
  { id: "rules", label: "Community rules" },
  { id: "questions", label: "Questions" },
];

const RuleList = ({ items, Icon, tone }: { items: string[]; Icon: typeof Check; tone: string }) => (
  <ul className={`mt-[20px] flex flex-col border-t-2 ${RULE}`}>
    {items.map((item) => (
      <li key={item} className={`flex min-h-[52px] items-center gap-[12px] border-b-2 ${RULE} py-[12px]`}>
        <Icon className={`size-[20px] flex-none ${tone}`} strokeWidth={2.5} aria-hidden="true" />
        <span className="ok-ui !text-[16px] !leading-[24px]">{item}</span>
      </li>
    ))}
  </ul>
);

export default function TermsPage() {
  return (
    <>
      <RailSection line={false} streams className="ok-section" aria-label="Terms of Service">
        <div className="ok-wrap">
          <Pair
            className="max-lg:[&_.ok-halftone]:hidden"
            split={[646, 553]}
            fill="right"
            tone={{ side: "left", corner: "tr" }}
            left={
              <HeroText
                kicker="Terms · Last updated October 2025"
                title={<>Terms of <Accent>Service</Accent></>}
                lede="Built on trust, transparency and community values. No hidden gotchas, just clear rules."
              />
            }
            right={
              <div id="disclaimer" className={`${ANCHOR} flex h-full flex-col`}>
                <p className="ok-chip flex items-center gap-[8px] !text-[var(--accent)]">
                  <TriangleAlert className="size-[14px]" aria-hidden="true" /> Read this first
                </p>
                <Heading size="title" className="mt-[12px]">Investment disclaimer</Heading>
                <p className={`${PROSE} mt-[16px]`}>
                  <strong>OpenStock is an educational and analysis tool, not a financial advisor.</strong>{" "}
                  Data is provided as is, for information only. Never invest money you cannot afford to lose. Always do your own
                  research or consult a certified professional before making financial decisions.
                </p>
              </div>
            }
          />
        </div>
      </RailSection>

      <RailSection className="ok-section" aria-label="The terms">
        <div className="ok-wrap">
          <WithToc toc={<Toc items={TOC} />}>
            <div className="flex flex-col gap-[64px] md:gap-[80px]">
              <section id="promise" className={ANCHOR} aria-labelledby="promise-h">
                <SectionHead id="promise-h" kicker="Our promise" title={<>What you can <Accent>count on</Accent></>} />
                <Board cols={2} className="mt-[32px]">
                  {PROMISES.map((promise, i) => (
                    <div key={promise} className="flex gap-[16px] p-[24px]">
                      <span className="ok-chip ok-num pt-[6px] !text-[var(--accent)]">{String(i + 1).padStart(2, "0")}</span>
                      <span className="ok-ui-title">{promise}</span>
                    </div>
                  ))}
                </Board>
              </section>

              <section id="rules" className={ANCHOR} aria-labelledby="rules-h">
                <SectionHead id="rules-h" kicker="Community rules" title={<>Do’s and <Accent>don’ts</Accent></>} />
                <Pair
                  className="mt-[32px]"
                  split={[600, 599]}
                  fill="right"
                  left={
                    <>
                      <Heading as="h3" size="title">Do</Heading>
                      <RuleList items={RULES.do} Icon={Check} tone="text-[var(--accent)]" />
                    </>
                  }
                  right={
                    <>
                      <Heading as="h3" size="title">Don’t</Heading>
                      <RuleList items={RULES.dont} Icon={X} tone="text-[var(--ink)]" />
                    </>
                  }
                />
              </section>

              <section id="questions" className={ANCHOR} aria-labelledby="questions-h">
                <SectionHead id="questions-h" kicker="Questions" title={<>Questions about <Accent>these terms?</Accent></>} />
                <p className={`${PROSE} mt-[16px]`}>
                  Email{" "}
                  <a href="mailto:opendevsociety@gmail.com" className={LINK}>opendevsociety@gmail.com</a>.
                </p>
              </section>
            </div>
          </WithToc>
        </div>
      </RailSection>
    </>
  );
}
