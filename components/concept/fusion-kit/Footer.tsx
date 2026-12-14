/* eslint-disable @next/next/no-img-element -- a 22px mark, nothing for next/image to gain */
import VectorWordmarkRaster from "@/components/concept/fusion-kit/Wordmark";
import { mona } from "@/components/concept/fusion-kit/fonts";
import LazyMount from "@/components/concept/fusion-kit/LazyMount";
import SponsorBand from "@/components/concept/fusion-kit/SponsorBand";
import { DISCORD_URL, REPO_URL } from "@/lib/constants";

const LINKEDIN_URL = "https://www.linkedin.com/company/opendevsociety-in/";
const ODS_URL = "https://opendevsociety.org";

// Every link the site's own footer (components/marketing/SiteFooter.tsx) carries, plus the app's way in.
const columns = (partnersHref: string) => [
  {
    head: "App",
    links: [
      { label: "Get started", href: "/sign-up" },
      { label: "Sign in", href: "/sign-in" },
      { label: "Wall of love", href: "/love" },
    ],
  },
  {
    head: "Product",
    links: [
      { label: "Stocks", href: "/s" },
      { label: "Guides", href: "/compare" },
      { label: "Changelog", href: "/changelog" },
      { label: "Architecture", href: "/api-docs" },
    ],
  },
  {
    head: "Community",
    links: [
      { label: "GitHub", href: REPO_URL },
      { label: "Discord", href: DISCORD_URL },
      { label: "LinkedIn", href: LINKEDIN_URL },
      { label: "AGPL-3.0 license", href: `${REPO_URL}/blob/main/LICENSE` },
    ],
  },
  {
    head: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Help", href: "/help" },
      { label: "Terms", href: "/terms" },
    ],
  },
  {
    head: "Support us",
    links: [
      { label: "Become a sponsor", href: "/sponsor" },
      { label: "Our partners", href: partnersHref },
      { label: "Our sponsors", href: "#sponsors" },
    ],
  },
];

/**
 * The dark page footer with the OPENSTOCK wordmark, under ODS's dither edge (paper dissolving into ink). `sponsorBand`
 * puts the full sponsor band (placement "footer") above it: on by default, off on the landing, which shows sponsors in
 * its partners section. `partnersHref` is where "Our partners" goes; the partners live on the landing.
 */
export default function Footer({ sponsorBand = true, partnersHref = "/concept/landing/fusion#partners" }: { sponsorBand?: boolean; partnersHref?: string }) {
  return (
    <>
    {sponsorBand && (
      <div className="ok-section bg-[var(--bg)]">
        <div className="ok-wrap">
          <SponsorBand placement="footer" />
        </div>
      </div>
    )}
    <div className="ok-dither" aria-hidden="true" />
    <footer className="ok-on-dark bg-[var(--dark)] pt-14">
      <div className="ok-wrap">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 lg:grid-cols-[1.4fr_repeat(5,minmax(0,1fr))] lg:gap-x-6">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <p className="max-w-[300px] font-[family-name:var(--font-text)] text-[14px] leading-[20px] text-[var(--dark-muted)]">
              A free, open-source stock market app by Open Dev Society. Market numbers on this page are illustrative.
            </p>
          </div>
          {columns(partnersHref).map((c) => (
            <nav key={c.head} aria-label={c.head}>
              <p className="ok-chip !text-[var(--dark-ink)]">{c.head}</p>
              <ul className="mt-4 flex flex-col gap-1">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                      className="inline-flex min-h-11 items-center md:min-h-8 font-[family-name:var(--font-text)] text-[15px] leading-[22px] text-[var(--dark-muted)] transition-colors duration-150 ease-out hover:text-[var(--dark-accent)]"
                    >
                      {l.label}{l.href.startsWith("http") ? " ↗" : ""}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-[var(--dark-line)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-[family-name:var(--font-text)] text-[13px] leading-[18px] text-[var(--dark-muted)]">© Open Dev Society · AGPL-3.0</p>
          <a
            href={ODS_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 w-fit items-center gap-2 font-[family-name:var(--font-text)] text-[13px] leading-[18px] text-[var(--dark-muted)] transition-colors duration-150 ease-out hover:text-[var(--dark-accent)] md:min-h-8"
          >
            <img src="/assets/icons/odsLogo.svg" alt="" width={22} height={22} className="size-[22px]" />
            An Open Dev Society initiative ↗
          </a>
        </div>
      </div>
      {/* the wordmark's font scales with its width (quoted at 1200), so its box keeps one ratio */}
      <LazyMount
        className="relative mt-8 aspect-[1200/300] w-full overflow-hidden"
        fallback={
          <p aria-hidden="true" className="flex h-full items-center justify-center font-[family-name:var(--font-display)] text-[19vw] font-[760] leading-none tracking-[-0.04em] text-[var(--dark-accent)]">
            OPENSTOCK
          </p>
        }
      >
        <VectorWordmarkRaster
          text="OPENSTOCK"
          font={{ fontFamily: mona.style.fontFamily, fontWeight: 760, fontSize: 250, lineHeight: "1em", letterSpacing: "-0.04em", textAlign: "center" }}
          // WebGL takes plain colours: --dark, --dark-accent, --frame and --dark-rose from fusion.css
          background="#031a1e"
          textColor="#5ecbcb"
          shade="#0b4e52"
          accent="rgba(240, 134, 149, 0.9)"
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
