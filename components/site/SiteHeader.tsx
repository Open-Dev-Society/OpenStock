"use client";

// The navigation: a 64px row between the rails that sticks to the top. It also mounts the Your list bar, once for the
// whole page. ReleaseRow sits above it and scrolls away.

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "./controls";
import { CloseIcon, GithubIcon, HeartIcon, MenuIcon, StarIcon } from "./icons";
import { LINKS } from "./links";
import { useSignedIn } from "./signed-in";
import { YourListBar } from "./your-list";

const ANCHORS = [
  { label: "Features", to: "/#features" },
  { label: "Stocks", to: LINKS.stocks },
  { label: "Guides", to: LINKS.guides },
  { label: "Self-host", to: "/#self-host" },
  { label: "Help", to: LINKS.help },
] as const;

/** The star count, rounded down: 22,557 reads 22.5k. */
function Stars({ count }: { readonly count?: number }) {
  if (!count) return null;
  return (
    <span className="flex items-center gap-1 text-[length:var(--text-label)] leading-[var(--leading-label)] tabular-nums text-[var(--muted)]">
      <StarIcon filled className="size-3 text-[var(--accent)]" />
      {count < 1000 ? count : `${Math.floor(count / 100) / 10}k`}
    </span>
  );
}

export default function SiteHeader({ stars }: { /** GitHub stars; without them the button just says GitHub */ readonly stars?: number }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const signedIn = useSignedIn();
  const here = (to: string) => path === to || path.startsWith(`${to}/`);
  const github = stars ? `GitHub, ${stars.toLocaleString("en-US")} stars` : "GitHub";

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const row = "os-h4 flex min-h-14 items-center gap-3 px-[var(--cell)]";
  return (
    <>
      <header className="sticky top-0 z-50 h-[var(--nav-h)] border-b border-[var(--line)] bg-[var(--paper)]">
        <nav aria-label="Main" className="os-container flex h-[calc(var(--nav-h)-1px)] items-center gap-4 border-x border-[var(--line)] px-[var(--cell)]">
          <Link href="/" aria-label="OpenStock home" className="flex h-11 shrink-0 items-center">
            <Image src="/assets/images/logo.png" alt="OpenStock" width={750} height={140} sizes="130px" priority className="h-5 w-auto sm:h-6" />
          </Link>
          <ul className="ml-8 hidden items-center gap-7 min-[996px]:flex">
            {ANCHORS.map((each) => (
              <li key={each.to}>
                <Link href={each.to} aria-current={here(each.to) ? "page" : undefined} className={`os-link os-label ${here(each.to) ? "" : "os-link--ink"}`}>
                  {each.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="ml-auto flex items-center gap-2">
            <a
              href={LINKS.github}
              rel="noopener"
              aria-label={github}
              className="os-label hidden h-11 items-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] px-2 transition-colors duration-[var(--dur-short)] hover:text-[var(--accent)] min-[640px]:flex"
            >
              <GithubIcon />
              GitHub
              <Stars count={stars} />
            </a>
            <Button href={LINKS.sponsor} variant="secondary" size="small">
              <HeartIcon className="size-4 text-[var(--accent)] max-[419px]:hidden" />
              Sponsor
            </Button>
            <Button href={signedIn ? LINKS.dashboard : LINKS.getStarted} size="small">
              {signedIn ? "Dashboard" : "Get started"}
            </Button>
            <button
              ref={toggle}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close the menu" : "Open the menu"}
              onClick={() => setOpen(!open)}
              className="-mr-3 grid size-11 shrink-0 cursor-pointer place-items-center min-[996px]:hidden"
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </nav>
        <div id="site-menu" hidden={!open} className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--nav-h))] overflow-y-auto border-y border-[var(--line)] bg-[var(--paper)] min-[996px]:hidden">
          <ul className="os-container border-x border-[var(--line)]">
            {ANCHORS.map((each, index) => (
              <li key={each.to} className={index === 0 ? "" : "border-t border-[var(--line)]"}>
                <Link href={each.to} aria-current={here(each.to) ? "page" : undefined} onClick={() => setOpen(false)} className={row}>
                  {each.label}
                </Link>
              </li>
            ))}
            <li className="border-t border-[var(--line)]">
              <a href={LINKS.github} rel="noopener" aria-label={github} className={row}>
                <GithubIcon /> GitHub
                <Stars count={stars} />
              </a>
            </li>
          </ul>
        </div>
      </header>
      <YourListBar />
    </>
  );
}
