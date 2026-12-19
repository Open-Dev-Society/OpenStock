// About: the three principles as ruled rows, each pointing at where to check it, then the Open Dev Society.
// Copy is OpenStock's own About page; the two dates are from its changelog.

import Image from "next/image";
import { Button, TextLink } from "@/components/site/controls";
import { AsciiField, Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { HeartIcon } from "@/components/site/icons";
import { LINKS } from "@/components/site/links";
import { PageHead } from "@/components/site/page-head";
import { Reveal } from "@/components/site/reveal";
import { GOOD_FIRST_ISSUES_URL } from "@/lib/constants";
import { REGISTERED_USERS } from "@/lib/sponsors";

export const metadata = {
    title: 'About | OpenStock',
    description: 'The story behind OpenStock and the Open Dev Society.',
};

const PRINCIPLES = [
  {
    title: "Open access",
    body: "No paywall on the core. Charts, watchlists and research stay free for everyone, and self-hosting unlocks everything.",
    link: "Browse the stock pages",
    href: LINKS.stocks,
  },
  {
    title: "Open source",
    body: "Fully transparent codebase. Audit our algorithms, contribute features, and build with us.",
    link: "Read the code",
    href: LINKS.github,
  },
  {
    title: "Community driven",
    body: "Powered by donations and volunteers. We answer to our users, not shareholders.",
    link: "Sponsor the project",
    href: LINKS.sponsor,
  },
] as const;

const FACTS = [
  { value: "28 Sep 2025", label: "Work started" },
  { value: "4 Oct 2025", label: "First deployed" },
  { value: "AGPL-3.0", label: "The licence on the code" },
  { value: REGISTERED_USERS, label: "Registered users" },
] as const;

export default function AboutPage() {
  return (
    <>
      <PageHead
        title="Tools for"
        accent="everyone."
        lead={
          <>
            <b>We believe financial intelligence shouldn’t be locked behind paywalls.</b> OpenStock is built by the community, for the community.
          </>
        }
      >
        <Button href={LINKS.github}>See the code</Button>
        <Button href={GOOD_FIRST_ISSUES_URL} variant="secondary">
          Contribute
        </Button>
      </PageHead>

      <section className="os-section">
        <SectionDivider index={1} total={2} label="Principles" />
        <div className="os-container">
          <div className="os-head">
            <SectionHeading accent="compromise on." className="pb-2 min-[996px]:w-2/3">
              What we won’t
            </SectionHeading>
          </div>
        </div>
        <ul className="os-container os-rule-t">
          {PRINCIPLES.map(({ title, body, link, href }, index) => (
            <li key={title} className="os-rule-b relative grid min-[768px]:grid-cols-[5fr_7fr]">
              <Mark className="-bottom-[7px] -left-1.5" />
              <Mark className="-bottom-[7px] -right-1.5" />
              <h3 className="os-h3 px-[var(--cell)] pb-2 pt-8 min-[768px]:py-10">{title}</h3>
              <Reveal delay={index * 60} className="flex flex-col items-start gap-5 px-[var(--cell)] pb-8 min-[768px]:border-l min-[768px]:border-[var(--line)] min-[768px]:py-10">
                <p className="os-desc max-w-[560px]">{body}</p>
                <TextLink href={href} className="text-base active:opacity-70">
                  {link}
                </TextLink>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="os-section">
        <SectionDivider index={2} total={2} label="Open Dev Society" />
        <div className="os-container os-rule-b grid min-[996px]:grid-cols-[5fr_7fr]">
          <div className="relative grid min-h-[280px] place-items-center overflow-hidden max-[995px]:border-b max-[995px]:border-[var(--line)]">
            <AsciiField columns={70} rows={36} fade="up" className="absolute inset-0" />
            <Reveal kind="wipe-up" className="relative border border-[var(--line-strong)] bg-[var(--paper)] p-10">
              <Image src="/assets/icons/odsLogo.svg" width={128} height={128} alt="Open Dev Society" className="size-32" />
            </Reveal>
          </div>
          <div className="flex flex-col items-start gap-6 px-[var(--cell)] py-12 min-[996px]:border-l min-[996px]:border-[var(--line)] min-[996px]:py-20">
            <SectionHeading accent="frustration." className="pb-2">
              Born from a simple
            </SectionHeading>
            <Reveal className="flex max-w-[600px] flex-col gap-4">
              <p className="os-read">
                <b>Why are powerful financial tools so expensive?</b> OpenStock is our answer.
              </p>
              <p className="os-desc">
                We are a collective of developers, designers and financial enthusiasts working under the Open Dev Society banner. Our mission is to democratise software by building high-quality, open-source alternatives to proprietary platforms.
              </p>
            </Reveal>
            <Button href="https://github.com/Open-Dev-Society" variant="secondary">
              Open Dev Society on GitHub
            </Button>
          </div>
        </div>
        <ul className="os-container os-rule-b grid grid-cols-2 min-[996px]:grid-cols-4">
          {FACTS.map(({ value, label }, index) => (
            <li key={label} className={`os-cell border-[var(--line)] ${index % 2 === 1 ? "border-l" : ""} ${index > 1 ? "max-[995px]:border-t" : ""} ${index === 2 ? "min-[996px]:border-l" : ""}`}>
              <p className="os-h4">{value}</p>
              <p className="mt-2 text-base text-[var(--muted)]">{label}</p>
            </li>
          ))}
        </ul>
        <div className="os-container os-rule-b os-cell flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-8">
          <p className="os-read">
            <b>Sponsors keep OpenStock free for everyone.</b>
          </p>
          <Button href={LINKS.sponsorTiers}>
            <HeartIcon />
            Become a sponsor
          </Button>
        </div>
      </section>
    </>
  );
}
