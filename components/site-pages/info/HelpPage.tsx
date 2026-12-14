import { ArrowDown, Mail } from "lucide-react";
import Pair from "@/components/site/Pair";
import RailSection from "@/components/site/RailSection";
import { Accent, Button, Halftone, Heading, Kicker, Lede } from "@/components/site/primitives";
import { ANCHOR, HeroText, PROSE, RULE, Plus } from "@/components/site-pages/info/parts";
import OpenOnHash from "@/components/site-pages/info/OpenOnHash";
import { DISCORD_URL, REPO_URL } from "@/lib/constants";

// /help: three ways in, the FAQ (#faq, each answer #faq-<n>, opened when linked) and the email fallback.

const FAQS = [
  {
    question: "Is OpenStock really free?",
    answer: "Yes. We run on sponsors and community contributions. Charts, watchlists and research stay free. OpenStock Cloud, coming soon, adds live quotes and email price alerts for $5 a month. Self-hosting includes both.",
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
    answer: "Charts come live from TradingView. Quotes, watchlist prices and alerts come from Finnhub; on this site they refresh hourly and every price shows when it was last traded.",
  },
  {
    question: "Which markets are supported?",
    answer: "US stocks, crypto and forex live; Canada and Australia delayed; Saudi Arabia and Poland delayed through Yahoo Finance; India (through BSE) and Germany end of day. Alerts work for US stocks and crypto.",
  },
  {
    question: "My alert hasn’t fired.",
    answer: "Price alerts are part of OpenStock Cloud (or a self-hosted instance in realtime mode). There they are checked every five minutes and emailed to your account address when the price crosses your target, or the 20, 50, 100 or 200-day moving average you picked. Check the alert’s status on the watchlist page.",
  },
  {
    question: "Can I contribute code or designs?",
    answer: "Absolutely. Issues labelled “good first issue” are a good start. We welcome designers, developers and writers alike.",
  },
];

const ROUTES = [
  { title: "How it works", body: "Data sources, background jobs and the AI behind the emails.", cta: "Read the architecture", href: "/api-docs" },
  { title: "Community chat", body: "Get answers from other users and the maintainers.", cta: "Join Discord", href: DISCORD_URL },
  { title: "Report a bug", body: "Found something broken? Tell us on GitHub.", cta: "Open an issue", href: `${REPO_URL}/issues` },
];

const EMAIL = "mailto:opendevsociety@gmail.com";
const faqId = (i: number) => `faq-${i + 1}`;

export default function HelpPage() {
  return (
    <>
      <OpenOnHash />

      <RailSection line={false} streams className="ok-section" aria-label="Help">
        <div className="ok-wrap">
          <Pair
            className="max-lg:[&_.ok-halftone]:hidden"
            split={[620, 579]}
            fill="right"
            tone={{ side: "left", corner: "tr" }}
            left={
              <HeroText kicker="Help" title={<>How can we <Accent>help?</Accent></>} lede="Community-powered support for everyone.">
                <Button href="#faq" variant="accent" arrow={false}>
                  Read the FAQ <ArrowDown aria-hidden="true" />
                </Button>
                <Button href={EMAIL} variant="dark" arrow={false}>
                  <Mail aria-hidden="true" /> Email support
                </Button>
              </HeroText>
            }
            right={
              <div>
                <h2 className="ok-chip !text-[var(--muted)]">Three ways in</h2>
                <ul className={`mt-[12px] border-t-2 ${RULE}`}>
                  {ROUTES.map((r) => (
                    <li key={r.title} className={`flex flex-col gap-[12px] border-b-2 ${RULE} py-[20px] xl:flex-row xl:items-center xl:justify-between xl:gap-[24px]`}>
                      <div className="min-w-0">
                        <Heading as="h3" size="title" className="!text-[28px] !leading-[28px]">{r.title}</Heading>
                        <p className="ok-meta mt-[6px] max-w-[34ch]">{r.body}</p>
                      </div>
                      <Button href={r.href} variant="light" className="shrink-0 self-start xl:self-auto">{r.cta}</Button>
                    </li>
                  ))}
                </ul>
              </div>
            }
          />
        </div>
      </RailSection>

      <RailSection id="faq" className={`ok-section ${ANCHOR}`} aria-labelledby="faq-h">
        <div className="ok-wrap">
          <div className="grid gap-[40px] lg:grid-cols-[430fr_670fr] lg:gap-[24px]">
            <div className="lg:sticky lg:top-[96px] lg:self-start">
              <Kicker>FAQ</Kicker>
              <Heading id="faq-h" className="mt-[12px]">
                Common <Accent>questions</Accent>
              </Heading>
            </div>
            <ul className="flex flex-col gap-[12px]">
              {FAQS.map((f, i) => (
                <li key={f.question}>
                  <details id={faqId(i)} className={`ok-faq ${ANCHOR} relative z-[2] border-2 ${RULE} bg-[var(--bg)] open:bg-[var(--panel-fill)]`}>
                    <summary className="flex min-h-[56px] items-center justify-between gap-[16px] px-[20px] py-[16px] transition-colors hover:bg-[var(--panel-fill)] sm:px-[24px]">
                      <h3 className="font-[family-name:var(--font-display)] text-[24px] uppercase leading-[24px] text-[var(--ink)]">{f.question}</h3>
                      <Plus className="size-[24px]" />
                    </summary>
                    <p className={`${PROSE} px-[20px] pb-[20px] sm:px-[24px]`}>{f.answer}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </RailSection>

      <RailSection className="ok-section" aria-labelledby="stuck-h">
        <div className="ok-wrap">
          <div className="ok-panel ok-panel-fill">
            <Halftone corner="tr" />
            <div className="relative flex flex-col items-start justify-between gap-[24px] md:flex-row md:items-end">
              <div>
                <Heading id="stuck-h">
                  Still <Accent>stuck?</Accent>
                </Heading>
                <Lede className="mt-[16px]">Our team and community answer emails, for free.</Lede>
              </div>
              <Button href={EMAIL} variant="accent" arrow={false}>
                <Mail aria-hidden="true" /> Email support
              </Button>
            </div>
          </div>
        </div>
      </RailSection>
    </>
  );
}
