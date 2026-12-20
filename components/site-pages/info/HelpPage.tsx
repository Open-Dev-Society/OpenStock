// /help: three places to go as whole-cell links, every question (#faq, each #faq-<n>) with its answer in the open, then
// the email address.

import type { ReactNode } from "react";
import { Button, TextLink } from "@/components/site/controls";
import { Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { PageHead } from "@/components/site/page-head";
import { Reveal } from "@/components/site/reveal";
import { GOOD_FIRST_ISSUES_URL } from "@/lib/constants";
import { CellLink } from "./cells";

const PLACES = [
  { title: "How it works", body: "Data sources, background jobs and the AI behind the emails.", link: "Read the architecture", href: LINKS.architecture },
  { title: "Community chat", body: "Get answers from other users and the maintainers.", link: "Join Discord", href: LINKS.discord },
  { title: "Report a bug", body: "Found something broken? Tell us on GitHub.", link: "Open an issue", href: `${LINKS.github}/issues` },
];

const FAQS: { question: string; answer: ReactNode }[] = [
  {
    question: "Is OpenStock really free?",
    answer: "Yes. We run on sponsors and community contributions. Charts, watchlists and research stay free with an account; without one, a company page is a short preview. OpenStock Cloud, coming soon, adds live quotes and email price alerts for $5 a month. Self-hosting includes both.",
  },
  {
    question: "How do I add a stock to my watchlist?",
    answer: "Press ⌘K (or Search stocks in the sidebar), open the company, then press Watch. It shows up in your watchlist and in the sidebar.",
  },
  {
    question: "Can I sort stocks into lists?",
    answer: "Yes. Next to your starred watchlist of up to 50 stocks, you can make up to 10 named lists of 50 each. Add a stock to one with the list button on any watchlist row, or straight from search.",
  },
  {
    question: "Is OpenStock in my language?",
    answer: "The app, the sign-in pages and the emails are in English, Polish and Arabic, with Arabic laid out right to left. OpenStock follows your browser’s language, or pick one from Language in the sidebar. This public site is in English.",
  },
  {
    question: "Where does the market data come from?",
    answer: "Charts come from TradingView. Some exchanges are delayed, and each chart shows its own label. Quotes, watchlist prices and alerts come from Finnhub; on this site they refresh hourly and every price shows when it was last traded.",
  },
  {
    question: "Which markets are supported?",
    answer: "Stocks in the US, Canada, Australia, India (through BSE), Germany, Poland and Saudi Arabia, plus crypto and forex. India, Germany and Poland have end-of-day charts. Saudi Arabia has no chart, because TradingView doesn’t allow it on other sites. Saudi and Polish prices are delayed, from Yahoo Finance. Alerts work for US stocks and crypto.",
  },
  {
    question: "My alert hasn’t fired.",
    answer: (
      <>
        Price alerts are part of OpenStock Cloud (or a self-hosted instance in realtime mode). There they are checked every five minutes and emailed to your account address when the price crosses your target, or the 20, 50, 100 or 200-day moving average you picked. Check the alert’s status on the{" "}
        <TextLink href={LINKS.watchlist} inline>watchlist page</TextLink>.
      </>
    ),
  },
  {
    question: "Can I contribute code or designs?",
    answer: (
      <>
        Absolutely. Issues labelled <TextLink href={GOOD_FIRST_ISSUES_URL} inline>“good first issue”</TextLink> are a good start. We welcome designers, developers and writers alike.
      </>
    ),
  },
];

export default function HelpPage() {
  return (
    <>
      <PageHead title="How can we" accent="help?" lead={<><b>Community-powered support for everyone.</b> No paywalls, just help.</>}>
        <Button href={LINKS.discord}>Join Discord</Button>
        <Button href={LINKS.email} variant="secondary">Email us</Button>
      </PageHead>

      <section className="os-section">
        <SectionDivider index={1} total={3} label="Where to go" />
        <div className="os-container os-head">
          <SectionHeading accent="start." className="pb-2">Three places to</SectionHeading>
        </div>
        <ul className="os-container os-rule-t os-rule-b grid min-[768px]:grid-cols-3">
          {PLACES.map(({ title, body, link, href }, index) => (
            <li key={title} className="border-[var(--line)] max-[767px]:[&+li]:border-t min-[768px]:[&+li]:border-l">
              <CellLink href={href} className="justify-between !gap-8">
                <Reveal as="span" delay={index * 70} className="flex flex-col gap-2">
                  <span className="os-h4">{title}</span>
                  <span className="os-desc">{body}</span>
                </Reveal>
                <span className="font-medium text-[var(--accent)] underline-offset-4 group-hover:underline group-focus-visible:underline">{link}</span>
              </CellLink>
            </li>
          ))}
        </ul>
      </section>

      <section id="faq" className="os-section">
        <SectionDivider index={2} total={3} label="FAQ" />
        <div className="os-container os-head">
          <SectionHeading accent="questions." className="pb-2">Common</SectionHeading>
        </div>
        <ul className="os-container os-rule-t">
          {FAQS.map(({ question, answer }, index) => (
            <li key={question} id={`faq-${index + 1}`} className="os-rule-b relative grid min-[768px]:grid-cols-[5fr_7fr]">
              <Mark className="-bottom-[7px] -left-1.5" />
              <Mark className="-bottom-[7px] -right-1.5" />
              <h3 className="os-h4 px-[var(--cell)] pt-6 min-[768px]:pb-6">{question}</h3>
              <Reveal className="px-[var(--cell)] pb-6 pt-2 min-[768px]:border-l min-[768px]:border-[var(--line)] min-[768px]:pt-7">
                <p className="os-desc max-w-[600px]">{answer}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="os-section">
        <SectionDivider index={3} total={3} label="Email" />
        <div className="os-container os-rule-b flex flex-col items-start gap-6 px-[var(--cell)] py-10 min-[768px]:flex-row min-[768px]:items-center min-[768px]:justify-between min-[996px]:py-14">
          <div className="flex flex-col gap-3">
            <SectionHeading accent="stuck?" className="pb-2">Still</SectionHeading>
            <Reveal as="p" className="os-read"><b>Our team and community answer emails,</b> for free.</Reveal>
          </div>
          <div className="flex flex-col items-start gap-3 min-[768px]:items-end">
            <Button href={LINKS.email}>Email support</Button>
            <p className="os-mono text-[var(--muted)] [overflow-wrap:anywhere]">{LINKS.email.replace("mailto:", "")}</p>
          </div>
        </div>
      </section>
    </>
  );
}
