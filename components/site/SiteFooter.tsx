/* eslint-disable @next/next/no-img-element -- a 22px mark, nothing for next/image to gain */
import Link from "next/link";
import { Github, Linkedin } from "lucide-react";
import Wordmark from "@/components/site/Wordmark";
import LazyMount from "@/components/site/LazyMount";
import SponsorBand from "@/components/site/SponsorBand";
import { RailRow } from "@/components/site/RailSection";
import { LinkArrow } from "@/components/site/primitives";
import { bebas } from "@/components/site/fonts";
import { DISCORD_URL, REPO_URL } from "@/lib/constants";

const LINKEDIN_URL = "https://www.linkedin.com/company/opendevsociety-in/";
const ODS_URL = "https://opendevsociety.org";

// Every link the previous site footer carried, plus the app's way in.
const COLUMNS = [
  { head: "App", links: [["/sign-up", "Get started"], ["/sign-in", "Sign in"]] },
  { head: "Product", links: [["/s", "Stocks"], ["/compare", "Guides"], ["/changelog", "Changelog"], ["/api-docs", "Architecture"]] },
  { head: "Community", links: [["/love", "Wall of love"], ["/sponsor", "Sponsor"], [REPO_URL, "GitHub"], [DISCORD_URL, "Discord"]] },
  { head: "Company", links: [["/about", "About"], ["/help", "Help"], ["/terms", "Terms"]] },
] as const;

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.11 13.11 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.211 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418m7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418" />
    </svg>
  );
}

const SOCIAL = [
  { href: REPO_URL, label: "OpenStock on GitHub", Icon: Github },
  { href: DISCORD_URL, label: "Open Dev Society on Discord", Icon: DiscordIcon },
  { href: LINKEDIN_URL, label: "Open Dev Society on LinkedIn", Icon: Linkedin },
] as const;

const ext = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});

/**
 * The sponsor band (placement "footer"), then the black footer: every site link, the socials, the Open Dev Society
 * line and the OPENSTOCK wordmark, which lights up as a pixel grid under the pointer (WebGL, mounted near the screen).
 */
export default function SiteFooter() {
  return (
    <>
      <RailRow />
      <div className="ok-section relative">
        <div className="ok-wrap">
          <SponsorBand placement="footer" />
        </div>
      </div>
      <RailRow />
      <footer className="relative pt-[56px]">
        <div className="ok-wrap">
          <div className="grid grid-cols-2 gap-x-[32px] gap-y-[40px] md:grid-cols-4 lg:grid-cols-[1.5fr_repeat(4,minmax(0,1fr))] lg:gap-x-[24px]">
            <div className="col-span-2 flex flex-col gap-[20px] md:col-span-4 lg:col-span-1">
              <p className="max-w-[300px] text-[14px] leading-[20px] text-[var(--muted)]">A free, open-source alternative to expensive market platforms.</p>
              <ul className="flex items-center gap-[8px]">
                {SOCIAL.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid size-[40px] place-items-center rounded-[var(--r-btn)] border border-[var(--line)] text-[var(--body)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">
                      <Icon className="size-[17px]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            {COLUMNS.map((c) => (
              <nav key={c.head} aria-label={c.head}>
                <p className="ok-chip">{c.head}</p>
                <ul className="mt-[16px] flex flex-col gap-[4px]">
                  {c.links.map(([href, label]) => (
                    <li key={label}>
                      <Link href={href} {...ext(href)} className="inline-flex min-h-[44px] items-center text-[16px] leading-[22px] text-[var(--muted)] transition-colors duration-150 hover:text-[var(--ink)] md:min-h-[32px]">
                        {label}
                        {href.startsWith("http") && <LinkArrow external className="ml-[4px] !size-[14px] text-[var(--muted)]" />}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="mt-[48px] flex flex-col gap-[16px] border-t border-[var(--hairline)] pt-[24px] sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[14px] leading-[18px] text-[var(--muted)]">© {new Date().getFullYear()} Open Dev Society · AGPL-3.0</p>
            <a href={ODS_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] w-fit items-center gap-[8px] text-[14px] leading-[18px] text-[var(--muted)] transition-colors hover:text-[var(--ink)] md:min-h-[32px]">
              <img src="/assets/icons/odsLogo.svg" alt="" width={22} height={22} className="size-[22px]" />
              An Open Dev Society initiative
              <LinkArrow external className="!size-[14px]" />
            </a>
          </div>
        </div>
        {/* the wordmark's font scales with its width (quoted at 1200), so its box keeps one ratio */}
        <LazyMount
          className="relative mt-[32px] aspect-[1200/300] w-full overflow-hidden"
          fallback={
            <p aria-hidden="true" className="flex h-full items-center justify-center font-[family-name:var(--font-display)] text-[23vw] leading-none text-[var(--ink)]">
              OPENSTOCK
            </p>
          }
        >
          <Wordmark
            text="OPENSTOCK"
            font={{ fontFamily: bebas.style.fontFamily, fontWeight: 400, fontSize: 280, lineHeight: "1em", letterSpacing: "-0.01em", textAlign: "center" }}
            // WebGL takes plain colours: black, the ink, a deep emerald and the site's --brand (#47d9bb)
            background="#000000"
            textColor="#f6f5f2"
            shade="#0b3a30"
            accent="rgba(71, 217, 187, 0.9)"
            reach={200}
            speed={50}
            damping={35}
            grid={{ size: 14, gap: 20, labels: false }}
            style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0 }}
          />
        </LazyMount>
      </footer>
    </>
  );
}
