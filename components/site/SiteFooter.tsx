/* eslint-disable @next/next/no-img-element -- a 20px mark and a decorative band, nothing for next/image to gain */
// The site's footer, the same on every page: the links, then every Partner and Company sponsor with the open slots.

import Image from "next/image";
import Link from "next/link";
import { Button, TextLink } from "./controls";
import { Mark } from "./frame";
import { DiscordIcon, GithubIcon, HeartIcon, LinkedinIcon, MailIcon } from "./icons";
import { LINKS } from "./links";
import { Reveal } from "./reveal";
import { OpenSlotTile, SponsorTile, openSlots, sponsorsOf } from "./sponsor-bits";

const GROUPS = [
  { name: "Partners", tier: "partner", span: "min-[996px]:col-span-3", grid: "sm:grid-cols-3" },
  { name: "Companies", tier: "company", span: "min-[996px]:col-span-4", grid: "sm:grid-cols-4" },
] as const;

const COLUMNS = [
  { name: "Product", links: [["Get started", LINKS.getStarted], ["Sign up", LINKS.signUp], ["Stocks", LINKS.stocks], ["Guides", LINKS.guides], ["Changelog", LINKS.changelog]] },
  { name: "Community", links: [["GitHub", LINKS.github], ["Discord", LINKS.discord], ["Wall of love", LINKS.love], ["Sponsor", LINKS.sponsor], ["Architecture", LINKS.architecture]] },
  { name: "Company", links: [["About", LINKS.about], ["Help", LINKS.help], ["Terms", LINKS.terms], ["Talk with us", LINKS.email]] },
] as const;

const SOCIALS = [
  { name: "OpenStock on GitHub", href: LINKS.github, Icon: GithubIcon },
  { name: "Open Dev Society on Discord", href: LINKS.discord, Icon: DiscordIcon },
  { name: "Open Dev Society on LinkedIn", href: LINKS.linkedin, Icon: LinkedinIcon },
] as const;

export default function SiteFooter() {
  return (
    <footer>
      <div className="os-container os-rule-t">
        <Mark className="-left-1.5 -top-[7px]" />
        <Mark className="-right-1.5 -top-[7px]" />
        <div className="grid min-[996px]:grid-cols-12">
          <div className="px-[var(--cell)] py-10 min-[996px]:col-span-7 min-[996px]:py-14">
            <Link href="/" aria-label="OpenStock home" className="inline-block">
              <Image src="/assets/images/logo.png" alt="OpenStock" width={750} height={140} sizes="360px" className="h-auto w-60 min-[996px]:w-[360px]" />
            </Link>
            <p className="os-read mt-5 max-w-[400px]">A free, open-source alternative to expensive market platforms.</p>
            <ul className="mt-7 flex gap-2">
              {SOCIALS.map(({ name, href, Icon }) => (
                <li key={name}>
                  <Button href={href} variant="secondary" ariaLabel={name} className="w-11 !px-0">
                    <Icon />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 border-[var(--line)] max-[995px]:border-t sm:grid-cols-3 min-[996px]:col-span-5 min-[996px]:border-l">
            {COLUMNS.map((column, index) => (
              <div key={column.name} className={`py-8 ps-[var(--cell)] pe-2 min-[996px]:py-14 ${index === 2 ? "max-sm:col-span-2 max-sm:border-t max-sm:border-[var(--line)]" : ""} ${index === 1 ? "max-sm:border-l max-sm:border-[var(--line)]" : ""}`}>
                <p id={`footer-${column.name}`} className="os-label text-[var(--muted)]">
                  {column.name}
                </p>
                <ul aria-labelledby={`footer-${column.name}`} className={`mt-3 grid gap-y-2 ${index === 2 ? "max-sm:grid-cols-2" : ""}`}>
                  {column.links.map(([name, href]) => (
                    <li key={name}>
                      <TextLink href={href} tone="ink">
                        {name}
                      </TextLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <section id="sponsors" aria-label="Sponsors" className="scroll-mt-[var(--nav-h)]">
          <div className="os-rule-t relative flex flex-wrap items-center justify-between gap-4 px-[var(--cell)] py-6">
            <Mark className="-left-1.5 -top-[7px]" />
            <Mark className="-right-1.5 -top-[7px]" />
            <p className="os-h4">
              Keep market data <span className="os-accent">free for everyone</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Button href={LINKS.sponsorTiers}>
                <HeartIcon />
                Become a sponsor
              </Button>
              <Button href={LINKS.sponsorEmail} variant="secondary">
                <MailIcon />
                Talk with us
              </Button>
            </div>
          </div>
          <div className="os-rule-t grid min-[996px]:grid-cols-7">
            {GROUPS.map(({ name, tier, span, grid }, index) => (
              <div key={tier} className={`px-[var(--cell)] py-6 ${span} ${index === 1 ? "border-[var(--line)] max-[995px]:border-t min-[996px]:border-l" : ""}`}>
                <p id={`sponsors-${tier}`} className="os-label text-[var(--muted)]">
                  {name}
                </p>
                <ul aria-labelledby={`sponsors-${tier}`} className={`mt-3 grid grid-cols-2 gap-2 ${grid}`}>
                  {sponsorsOf(tier).map((each) => (
                    <li key={each.slug}>
                      <SponsorTile sponsor={each} placement="footer" className="h-16 w-full px-3" />
                    </li>
                  ))}
                  {Array.from({ length: openSlots(tier) }, (_, i) => (
                    <li key={i}>
                      <OpenSlotTile tier={tier} className="h-16 w-full" />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <div className="os-rule-t os-label flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-[var(--cell)] py-6 text-[var(--muted)]">
          <p>OpenStock shows market information. It is not financial advice.</p>
          <p className="flex flex-wrap items-center gap-x-2">
            <span>© {new Date().getFullYear()}</span>
            <a href={LINKS.openDevSociety} rel="noopener" className="inline-flex items-center gap-2 text-[var(--ink)]">
              <img src="/assets/icons/odsLogo.svg" alt="" width={20} height={20} loading="lazy" decoding="async" className="size-5" />
              <span className="os-link os-link--ink">Open Dev Society</span>
            </a>
            <span>· AGPL-3.0</span>
          </p>
        </div>
      </div>
      {/* The rails end here, on the top edge of the printed listings. */}
      <div data-wide className="relative">
        <div className="os-container z-[1]">
          <Mark className="-left-1.5 -top-[7px]" />
          <Mark className="-right-1.5 -top-[7px]" />
        </div>
        <Reveal kind="wipe-right" className="h-32 overflow-clip bg-[var(--paper)] min-[996px]:h-52">
          <img src="/site/footer-listings.webp" alt="" width={1600} height={383} loading="lazy" decoding="async" className="os-slide h-full w-[200%] max-w-none object-cover object-bottom min-[996px]:w-[115%]" />
        </Reveal>
      </div>
    </footer>
  );
}
