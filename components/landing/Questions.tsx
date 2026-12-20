"use client";

// Questions. Its own idea: every row gives its short answer away while it is still closed ("Nothing", "Hourly",
// "Never sold"), so the list can be read without opening anything. The open row carries the accent tick on the column line.
// Every answer comes from OpenStock's own help page, terms and README.

import { useId, useState, type ReactNode } from "react";

import { TextLink } from "@/components/site/controls";
import { Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { PlusIcon } from "@/components/site/icons";
import { LINKS } from "@/components/site/links";
import { Reveal } from "@/components/site/reveal";

type Question = { readonly ask: string; readonly short: string; readonly answer: ReactNode };

const QUESTIONS: ReadonlyArray<Question> = [
  {
    ask: "What does it cost?",
    short: "Nothing",
    answer: (
      <>
        <b>This site is free.</b> Sponsors and contributors keep charts, watchlists and research that way. OpenStock Cloud, coming soon, adds live quotes and email price alerts for $5 a month. Your own copy includes both.
      </>
    ),
  },
  {
    ask: "How fresh are the prices?",
    short: "Hourly",
    answer: (
      <>
        <b>Quotes refresh every hour.</b> They come from Finnhub, and each one shows when it was last traded. Charts come from TradingView. Some exchanges are delayed, and each chart shows its own label.
      </>
    ),
  },
  {
    ask: "Which markets can I follow?",
    short: "Nine",
    answer: (
      <>
        <b>Seven stock markets, plus crypto and forex.</b> India, Germany and Poland have end-of-day charts. Saudi Arabia has delayed prices but no chart, because TradingView doesn&apos;t allow it on other sites. Polish prices are delayed too.
      </>
    ),
  },
  {
    ask: "Can it email me about a price?",
    short: "Not on this site",
    answer: (
      <>
        <b>Alerts need Cloud or your own copy.</b> There, prices are checked every five minutes, and you get an email when one crosses your target or a moving average. They work for US stocks and crypto.
      </>
    ),
  },
  {
    ask: "Do I need an account?",
    short: "A free one",
    answer: (
      <>
        <b>Yes, and it&apos;s free.</b> Look through <TextLink href={LINKS.stocks} inline>every S&amp;P 500 and Nasdaq-100 company</TextLink> first. Your account opens the full pages, and keeps a watchlist of up to 50 stocks and ten named lists.
      </>
    ),
  },
  {
    ask: "Which languages does it speak?",
    short: "Three",
    answer: (
      <>
        <b>English, Polish and Arabic.</b> That covers the app, the sign-in pages and the emails, with Arabic laid out right to left.
      </>
    ),
  },
  {
    ask: "What happens to my data?",
    short: "Never sold",
    answer: (
      <>
        <b>We will never sell your personal data.</b> You own your watchlists and analysis. It is all in the <TextLink href={LINKS.terms} inline>terms</TextLink>, and the <TextLink href={LINKS.github} inline>code</TextLink> is public.
      </>
    ),
  },
];

function Row({ question, open, onToggle }: { readonly question: Question; readonly open: boolean; readonly onToggle: () => void }) {
  const id = useId();
  return (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 -left-px z-[1] w-0.5 origin-top bg-[var(--accent)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${open ? "" : "scale-y-0"}`}
      />
      <h3>
        <button
          type="button"
          id={`${id}-ask`}
          aria-expanded={open}
          aria-controls={`${id}-answer`}
          onClick={onToggle}
          className="os-row-hover group grid min-h-[76px] w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-[var(--cell)] py-5 text-left -outline-offset-2! min-[768px]:grid-cols-[1fr_auto_auto] min-[768px]:gap-x-6"
        >
          <span className="os-h4 transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none">{question.ask}</span>
          <span className={`os-mono transition-colors duration-[var(--dur-short)] max-[767px]:col-start-1 max-[767px]:row-start-2 ${open ? "text-[var(--accent)]" : "text-[var(--muted)]"}`}>{question.short}</span>
          <span
            className={`grid size-10 place-items-center rounded-[var(--radius-control)] transition-[scale,background-color,color] duration-[var(--dur-base)] ease-[var(--ease-out)] group-active:scale-90 motion-reduce:transition-none max-[767px]:col-start-2 max-[767px]:row-span-2 max-[767px]:row-start-1 ${open ? "bg-[var(--tint)] text-[var(--accent)]" : "bg-[var(--control)] text-[var(--ink)]"}`}
          >
            <PlusIcon className={`size-4 transition-[rotate] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${open ? "rotate-[135deg]" : ""}`} />
          </span>
        </button>
      </h3>
      <div
        id={`${id}-answer`}
        role="region"
        aria-labelledby={`${id}-ask`}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <p
            className={`os-desc max-w-[620px] px-[var(--cell)] pb-8 pt-1 transition-[visibility,translate] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${open ? "" : "invisible translate-y-3"}`}
          >
            {question.answer}
          </p>
        </div>
      </div>
    </>
  );
}

export default function Questions() {
  const [open, setOpen] = useState<number | undefined>(0);
  return (
    <section id="questions" aria-label="Questions" className="os-section">
      <SectionDivider index={7} total={8} label="Questions" />
      <div className="os-container grid min-[996px]:grid-cols-12">
        <div className="min-[996px]:col-span-4">
          <div className="px-[var(--cell)] pb-10 pt-12 min-[996px]:sticky min-[996px]:top-[var(--nav-h)] min-[996px]:pt-6">
            {/* The entrance clips to the box once it ends: the padding keeps descenders and underlines whole. */}
            <SectionHeading accent="sign up" className="pb-2">
              Before you
            </SectionHeading>
            <Reveal as="p" delay={90} className="os-desc mt-4 pb-1">
              <b>Something else?</b> Ask on{" "}
              <TextLink href={LINKS.discord} inline>
                Discord
              </TextLink>{" "}
              or{" "}
              <TextLink href={LINKS.email} inline>
                email us
              </TextLink>
              . We answer for free.
            </Reveal>
          </div>
        </div>
        <div className="relative max-[995px]:border-t max-[995px]:border-[var(--line)] min-[996px]:col-span-8 min-[996px]:border-l min-[996px]:border-[var(--line)]">
          <Mark className="-left-[7px] -top-[7px] max-[995px]:hidden" />
          <Mark className="-bottom-1.5 -left-1.5 min-[996px]:-left-[7px]" />
          <Mark className="-bottom-1.5 -right-1.5" />
          <ul>
            {QUESTIONS.map((question, index) => (
              <Reveal as="li" key={question.ask} delay={index * 80} className="os-rule-b relative">
                <Row question={question} open={open === index} onToggle={() => setOpen(open === index ? undefined : index)} />
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
