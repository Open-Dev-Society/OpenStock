/* eslint-disable @next/next/no-img-element -- a 22px mark, nothing for next/image to gain */
import VectorWordmarkRaster from "@/components/concept/fusion-kit/Wordmark";
import { bebas } from "@/components/concept/fusion-kit/fonts";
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
 * The black page footer with the OPENSTOCK wordmark. `sponsorBand` puts the company-tier sponsor band (placement
 * "footer") on a white strip above it: on by default, off on the landing, which shows the band in its partners section.
 * `partnersHref` is where "Our partners" goes; the partners live on the landing.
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
    <footer className="bg-[var(--dark)] pt-16">
      <div className="ok-wrap">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 lg:grid-cols-[1.4fr_repeat(5,minmax(0,1fr))] lg:gap-x-6">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <p className="max-w-[300px] font-[family-name:var(--font-text)] text-[14px] leading-[18.2px] text-white/60">
              A free, open-source stock market app by Open Dev Society. Market numbers on this page are illustrative.
            </p>
          </div>
          {columns(partnersHref).map((c) => (
            <nav key={c.head} aria-label={c.head}>
              <p className="ok-chip text-white">{c.head}</p>
              <ul className="mt-4 flex flex-col gap-1">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                      className="inline-flex min-h-11 items-center md:min-h-8 font-[family-name:var(--font-text)] text-[16px] leading-[22.4px] text-white/60 transition-colors duration-150 ease-out hover:text-white"
                    >
                      {l.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-[family-name:var(--font-text)] text-[14px] leading-[18.2px] text-white/60">© Open Dev Society · AGPL-3.0</p>
          <a
            href={ODS_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 w-fit items-center gap-2 font-[family-name:var(--font-text)] text-[14px] leading-[18.2px] text-white/60 transition-colors duration-150 ease-out hover:text-white md:min-h-8"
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
          <p aria-hidden="true" className="flex h-full items-center justify-center font-[family-name:var(--font-display)] text-[23vw] leading-none text-white">
            OPENSTOCK
          </p>
        }
      >
        <VectorWordmarkRaster
          text="OPENSTOCK"
          font={{ fontFamily: bebas.style.fontFamily, fontWeight: 400, fontSize: 280, lineHeight: "1em", letterSpacing: "-0.01em", textAlign: "center" }}
          background="#000000"
          textColor="#ffffff"
          shade="#1e3a8a"
          accent="rgba(37, 99, 235, 0.9)"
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
