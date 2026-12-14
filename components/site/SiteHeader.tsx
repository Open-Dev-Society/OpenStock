import Image from "next/image";
import Link from "next/link";
import { Github, Heart, Star } from "lucide-react";
import { Button } from "@/components/site/primitives";
import UpdateBanner from "@/components/UpdateBanner";
import { formatCount } from "@/lib/github";
import { REPO_URL } from "@/lib/constants";

const NAV = [
  ["/#inside", "Product"],
  ["/#data", "Data"],
  ["/#self-host", "Self-host"],
  ["/about", "About"],
] as const;

const link = "flex min-h-[44px] items-center whitespace-nowrap text-[14px] font-medium leading-none text-[var(--body)] transition-colors duration-150 hover:text-[var(--ink)]";

/**
 * The black page header: the release banner above it, then logo, the landing's sections and About, GitHub with live
 * stars, Sign in, a Sponsor button and Get started. No session read: /sign-in and /sign-up send a signed-in visitor on.
 */
export default function SiteHeader({ stars }: { stars?: number }) {
  return (
    <>
      {/* Padding on a wrapper, not margins on the banner: it's w-full, so margins pushed it past the screen */}
      <div className="ok-wrap relative z-[2] pt-[12px]">
        <UpdateBanner />
      </div>
      <header className="sticky top-0 z-50 mt-[12px] border-b border-[var(--hairline)] bg-[var(--bg)]/90 backdrop-blur-md">
        <div className="ok-wrap flex h-[64px] items-center gap-[16px] lg:gap-[28px]">
          <Link href="/" aria-label="OpenStock home" className="shrink-0">
            <Image src="/assets/images/logo.png" alt="OpenStock" width={750} height={140} priority className="h-auto w-[112px] sm:w-[140px]" />
          </Link>
          {/* Not below lg: the links plus the buttons don't fit a 768px tablet */}
          <nav aria-label="Main" className="hidden items-center gap-[24px] lg:flex">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} className={link}>{label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-[12px] sm:gap-[20px]">
            <a href={REPO_URL} target="_blank" rel="noreferrer" className={`${link} hidden gap-[8px] sm:flex`} aria-label={`OpenStock on GitHub${stars ? `, ${formatCount(stars)} stars` : ""}`}>
              <Github aria-hidden strokeWidth={2} className="size-[16px]" />
              GitHub
              {stars ? (
                <span className="flex items-center gap-[4px] font-[family-name:var(--font-mono)] text-[12px] text-[var(--muted)]">
                  <Star aria-hidden strokeWidth={2} className="size-[12px]" />
                  {formatCount(stars)}
                </span>
              ) : null}
            </a>
            <Link href="/sign-in" className={link}>Sign in</Link>
            {/* not on phones: Sign in and Get started fill the bar; the footer band carries the sponsor buttons */}
            <Button href="/sponsor" size="sm" arrow={false} icon={<Heart aria-hidden strokeWidth={2} className="text-[var(--accent)]" />} className="hidden sm:inline-flex">
              Sponsor
            </Button>
            <Button href="/sign-in" variant="accent" size="sm" arrow={false}>Get started</Button>
          </div>
        </div>
      </header>
    </>
  );
}
