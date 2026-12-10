"use client";
import { Accent, Button, DotFigure, Heading, Lede } from "@/components/concept/fusion-kit/primitives";

import Pair from "@/components/concept/fusion-kit/Pair";
import { formatCount } from "@/lib/github";
import LinkPreview from "@/components/concept/landing-fusion/ui/link-preview";

const G = "https://github.com/Open-Dev-Society/OpenStock";

const LINK_FONT = {
  fontFamily: "var(--font-text)",
  fontSize: "16px",
  fontWeight: 450,
  lineHeight: "24px",
  letterSpacing: "0em",
  textAlign: "left",
};

export default function OpenSource({ repo }: { repo: { stars: number; forks: number } | null }) {
  return (
    <section className="ok-section bg-[var(--bg)]" aria-labelledby="oss-h">
      <div className="ok-wrap">
        <Heading id="oss-h">
          Open to everyone, <Accent>every line</Accent>
        </Heading>
        <Lede className="mt-4 max-w-[680px]">Open source under AGPL-3.0. Three languages, small phones, and stock pages anyone can read without an account.</Lede>

        <Pair
          className="mt-8"
          split={[620, 579]}
          lean="fwd"
          dark="left"
          left={
            <div className="flex h-full flex-col">
              <p className="ok-chip text-white/70">License · AGPL-3.0{repo && ` · ${formatCount(repo.stars)} stars · ${formatCount(repo.forks)} forks`}</p>
              <h3 className="ok-title mt-4 !text-white">The code is the product</h3>
              <p className="mt-4 max-w-[460px] font-[family-name:var(--font-text)] text-[16px] leading-[22.4px] text-white/75">
                Every chart, alert and AI score on this page is built in the open by Open Dev Society. Improve it with a pull request, or run your own copy with
                Docker; the README covers the environment keys.
              </p>
              <div className="ok-code mt-6 overflow-x-auto ring-1 ring-white/15" aria-label="Self-hosting commands">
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
              <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 lg:mt-auto lg:pt-6">
                <Button href={G} variant="light">
                  Read the code on GitHub ↗
                </Button>
                <div className="flex items-end gap-3">
                  <p className="font-[family-name:var(--font-data)] text-[48px] font-black leading-[48px] tracking-[-2px] text-[var(--tint-5)]">$5</p>
                  <div className="pb-1">
                    <p className="ok-chip text-white">Cloud · coming soon</p>
                    <p className="font-[family-name:var(--font-text)] text-[14px] leading-[18.2px] text-white/70">a month, if we run it for you</p>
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
                <div className="po-mat mt-3">
                  <div className="po-card flex items-center justify-between gap-3 px-4 py-2">
                    <span lang="en" className="ok-ui">
                      English
                    </span>
                    <span lang="pl" className="ok-ui">
                      Polski
                    </span>
                    <span lang="ar" dir="rtl" className="ok-ui font-[450] text-[var(--accent)]">
                      العربية
                    </span>
                    <span className="ok-pill">RTL</span>
                  </div>
                </div>
              </li>
              <li className="border-t-2 border-black py-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h3 className="ok-title">Small phones too</h3>
                    <p className="ok-body mt-2">The full app on screens from 320px wide.</p>
                  </div>
                  <DotFigure className="shrink-0 !text-[48px] !leading-[48px]">320</DotFigure>
                </div>
              </li>
              <li className="border-t-2 border-black pt-5">
                <h3 className="ok-title">Public pages</h3>
                <p className="ok-body mt-2">Every stock has a public page with its SEC filings, no account needed, plus compare guides in plain words.</p>
                <div className="mt-2 flex flex-col [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
                  <LinkPreview
                    title="Browse public stock pages ↗"
                    link="/s"
                    imageMode="original"
                    previewWidth={280}
                    previewHeight={150}
                    radius={0}
                    shadow={false}
                    textColor="#2563eb"
                    underlineColor="#2563eb"
                    font={LINK_FONT}
                  />
                  <LinkPreview
                    title="Read the compare guides ↗"
                    link="/compare"
                    imageMode="original"
                    previewWidth={280}
                    previewHeight={150}
                    radius={0}
                    shadow={false}
                    textColor="#2563eb"
                    underlineColor="#2563eb"
                    font={LINK_FONT}
                  />
                </div>
              </li>
            </ul>
          }
        />
      </div>
    </section>
  );
}
