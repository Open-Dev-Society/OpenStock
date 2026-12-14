import Link from "next/link";
import { Accent, Button, Figure, Heading, Kicker, Lede, Num, Serial } from "@/components/concept/fusion-kit/primitives";
import Pair from "@/components/concept/fusion-kit/Pair";
import { formatCount } from "@/lib/github";
import { REGISTERED_USERS } from "@/lib/sponsors";

const G = "https://github.com/Open-Dev-Society/OpenStock";

const link = "ok-ui inline-flex min-h-11 items-center !text-[var(--accent)] underline decoration-1 underline-offset-4 transition-colors hover:!text-[var(--accent-hover)]";

export default function OpenSource({ repo }: { repo: { stars: number; forks: number } | null }) {
  return (
    <section className="ok-section" aria-labelledby="oss-h">
      <div className="ok-wrap">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <Kicker>05 · In the open</Kicker>
            <Heading id="oss-h" className="mt-4">
              Open to everyone, <Accent>every line.</Accent>
            </Heading>
          </div>
          <Lede className="max-w-[34rem] lg:justify-self-end">Open source under AGPL-3.0. Three languages, small phones, and stock pages anyone can read without an account.</Lede>
        </div>

        <Pair
          className="mt-10"
          split={[620, 579]}
          dark="left"
          left={
            <div className="flex h-full flex-col">
              <p className="ok-chip !text-[var(--dark-muted)]">
                License · AGPL-3.0
                {repo && (
                  <>
                    {" · "}
                    <span className="ok-num !text-[var(--dark-accent)]">{formatCount(repo.stars)}</span> stars ·{" "}
                    <span className="ok-num !text-[var(--dark-accent)]">{formatCount(repo.forks)}</span> forks
                  </>
                )}
              </p>
              <h3 className="ok-title mt-4 !text-[var(--dark-ink)]">The code is the product</h3>
              <p className="ok-body mt-3 max-w-[460px] !text-[var(--dark-muted)]">
                Every chart, alert and AI score on this page is built in the open by Open Dev Society. Improve it with a pull request, or run your own copy with
                Docker; the README covers the environment keys.
              </p>
              <div className="ok-code mt-6 overflow-x-auto bg-[var(--dark-card)] shadow-[0_0_0_1px_var(--dark-line)]" aria-label="Self-hosting commands">
                <pre className="px-4 py-4">
                  <code>
                    <span className="block syn-p"># self-host with Docker</span>
                    <span className="block">
                      <span className="syn-k">git</span> clone <span className="syn-s">{G}.git</span>
                    </span>
                    <span className="block">
                      <span className="syn-k">cd</span> OpenStock <span className="syn-p">&amp;&amp;</span> <span className="syn-k">docker</span> compose up{" "}
                      <span className="syn-c">-d</span>
                    </span>
                  </code>
                </pre>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-5 lg:mt-auto lg:pt-6">
                <Button href={G} variant="bright">
                  Read the code on GitHub ↗
                </Button>
                <div className="flex items-end gap-3">
                  <p className="ok-num text-[44px] font-medium leading-[44px] tracking-[-0.05em] text-[var(--dark-accent)]">$5</p>
                  <div className="pb-0.5">
                    <p className="ok-chip !text-[var(--dark-ink)]">Cloud · coming soon</p>
                    <p className="font-[family-name:var(--font-text)] text-[13px] leading-[18px] text-[var(--dark-muted)]">a month, if we run it for you</p>
                  </div>
                </div>
              </div>
            </div>
          }
          right={
            <ul className="flex h-full flex-col" aria-label="Access">
              <li className="pb-5">
                <h3 className="ok-title">Three languages</h3>
                <p className="ok-body mt-2">English, Polish and Arabic. Arabic flips the layout right to left.</p>
                <div className="po-card mt-3 flex items-center justify-between gap-3 px-4 py-2.5">
                  <span lang="en" className="ok-ui">
                    English
                  </span>
                  <span lang="pl" className="ok-ui">
                    Polski
                  </span>
                  <span lang="ar" dir="rtl" className="ok-ui font-semibold !text-[var(--accent)]">
                    العربية
                  </span>
                  <span className="ok-pill">RTL</span>
                </div>
              </li>
              <li className="border-t border-[var(--line-strong)] py-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h3 className="ok-title">Small phones too</h3>
                    <p className="ok-body mt-2">The full app on screens from 320px wide.</p>
                  </div>
                  <Figure className="shrink-0 !text-[44px]">320</Figure>
                </div>
              </li>
              <li className="border-t border-[var(--line-strong)] py-5">
                <h3 className="ok-title">Public pages</h3>
                <p className="ok-body mt-2">Every stock has a public page with its SEC filings, no account needed, plus compare guides in plain words.</p>
                <div className="mt-1 flex flex-col">
                  <Link href="/s" className={link}>
                    Browse public stock pages →
                  </Link>
                  <Link href="/compare" className={`${link} -mt-2`}>
                    Read the compare guides →
                  </Link>
                </div>
              </li>
              {/* the register of holders: the wall of love */}
              <li className="mt-auto border-t border-[var(--line-strong)] pt-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <Serial>Register of holders</Serial>
                    <p className="mt-2 flex items-baseline gap-3">
                      <Num className="text-[40px] font-medium leading-[44px] tracking-[-0.04em] text-[var(--ink)]">{REGISTERED_USERS}</Num>
                      <span className="ok-meta">registered users chose an open app over a paid plan</span>
                    </p>
                  </div>
                  <a href="/love" className={link}>
                    Read the wall of love →
                  </a>
                </div>
              </li>
            </ul>
          }
        />
      </div>
    </section>
  );
}
