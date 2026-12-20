// /terms: the disclaimer set large in its own cell (#disclaimer), the four promises as a ruled grid (#promise), the
// rules as two facing columns (#rules) and who to ask (#questions).

import { TextLink } from "@/components/site/controls";
import { SectionDivider, SectionHeading } from "@/components/site/frame";
import { CheckIcon, CloseIcon } from "@/components/site/icons";
import { LINKS } from "@/components/site/links";
import { PageHead } from "@/components/site/page-head";
import { Reveal } from "@/components/site/reveal";

const PROMISES = [
  "Core features will remain free forever.",
  "We will never sell your personal data.",
  "Terms changes will be discussed openly.",
  "You own your watchlists and analysis.",
];

const RULES = [
  { title: "Do", Icon: CheckIcon, tone: "text-[var(--accent)]", items: ["Share knowledge freely", "Use the API for personal projects", "Respect other members"] },
  { title: "Don’t", Icon: CloseIcon, tone: "text-[var(--muted)]", items: ["Scrape data excessively", "Share API keys", "Use OpenStock for high-frequency trading"] },
];

export default function TermsPage() {
  return (
    <>
      <PageHead title="Terms of" accent="Service" lead={<><b>Built on trust, transparency and community values.</b> No hidden gotchas, just clear rules.</>}>
        <p className="os-mono text-[var(--muted)]">Last updated October 2025</p>
      </PageHead>

      <section id="disclaimer" className="os-section">
        <SectionDivider index={1} total={3} label="Disclaimer" />
        <div className="os-container os-rule-b grid min-[996px]:grid-cols-[5fr_7fr]">
          <div className="px-[var(--cell)] pb-4 pt-8 min-[996px]:py-14">
            <SectionHeading accent="disclaimer" className="pb-2">Investment</SectionHeading>
          </div>
          <div className="relative px-[var(--cell)] pb-8 min-[996px]:border-l min-[996px]:border-[var(--line)] min-[996px]:py-14">
            <Reveal as="span" kind="draw-y" className="absolute -left-px top-14 h-24 w-0.5 bg-[var(--accent)] max-[995px]:hidden" />
            <Reveal as="p" className="os-read">
              <b>OpenStock is an educational and analysis tool, not a financial advisor.</b> Data is provided as is, for information only. Never invest money you cannot afford to lose. Always do your own research or consult a certified professional before making financial decisions.
            </Reveal>
          </div>
        </div>
      </section>

      <section id="promise" className="os-section">
        <SectionDivider index={2} total={3} label="Our promise" />
        <div className="os-container os-head">
          <SectionHeading accent="count on." className="pb-2">What you can</SectionHeading>
        </div>
        <ul className="os-container os-rule-t grid min-[768px]:grid-cols-2">
          {PROMISES.map((promise, index) => (
            <li key={promise} className="os-rule-b flex gap-4 p-[var(--cell)] min-[768px]:flex-col min-[768px]:gap-8 min-[768px]:even:border-l min-[768px]:even:border-[var(--line)]">
              <CheckIcon className="mt-1 size-6 shrink-0 text-[var(--accent)] min-[768px]:mt-0" />
              <Reveal as="p" delay={(index % 2) * 70} className="os-h4">{promise}</Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section id="rules" className="os-section">
        <SectionDivider index={3} total={3} label="Community rules" />
        <div className="os-container os-head">
          <SectionHeading accent="don’ts." className="pb-2">Do’s and</SectionHeading>
        </div>
        <div className="os-container os-rule-t os-rule-b grid min-[768px]:grid-cols-2">
          {RULES.map(({ title, Icon, tone, items }, column) => (
            <div key={title} className="border-[var(--line)] max-[767px]:[&+div]:border-t min-[768px]:[&+div]:border-l">
              <h3 className="os-h3 px-[var(--cell)] py-6">{title}</h3>
              <Reveal as="ul" delay={column * 80}>
                {items.map((item) => (
                  <li key={item} className="os-rule-t flex items-center gap-4 px-[var(--cell)] py-4">
                    <Icon className={`size-4 shrink-0 ${tone}`} />
                    {item}
                  </li>
                ))}
              </Reveal>
            </div>
          ))}
        </div>
        <div id="questions" className="os-container os-cell os-rule-b">
          <p className="os-desc">
            <b>Questions about these terms?</b> Email{" "}
            <TextLink href={LINKS.email} inline className="[overflow-wrap:anywhere]">{LINKS.email.replace("mailto:", "")}</TextLink>.
          </p>
        </div>
      </section>
    </>
  );
}
