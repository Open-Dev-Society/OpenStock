import type { Metadata } from "next";
import Image from "next/image";
import FusionRoot from "@/components/concept/fusion-kit/FusionRoot";
import Header from "@/components/concept/fusion-kit/Header";
import Footer from "@/components/concept/fusion-kit/Footer";
import Pair from "@/components/concept/fusion-kit/Pair";
import { Accent, Button, Heading } from "@/components/concept/fusion-kit/primitives";
import PageTop, { Kicker } from "@/components/concept/redesign-community/PageTop";
import { GOOD_FIRST_ISSUES_URL, REPO_URL } from "@/lib/constants";

// A design concept of /about: not linked from the site and kept out of search
export const metadata: Metadata = {
  title: "About OpenStock · Fusion concept",
  description: "The story behind OpenStock and the Open Dev Society.",
  robots: { index: false, follow: false },
};

const PRINCIPLES = [
  { title: "Open access", body: "No paywall on the core. Charts, watchlists and research stay free for everyone, and self-hosting unlocks everything." },
  { title: "Open source", body: "Fully transparent codebase. Audit our algorithms, contribute features, and build with us." },
  { title: "Community driven", body: "Powered by donations and volunteers. We answer to our users, not shareholders." },
];

export default function AboutConceptPage() {
  return (
    <FusionRoot>
      <Header />
      <PageTop
        kicker="About"
        title={
          <>
            Tools for <Accent>everyone.</Accent>
          </>
        }
        lede="We believe financial intelligence shouldn’t be locked behind paywalls. OpenStock is built by the community, for the community."
      >
        <Button href={REPO_URL} target="_blank" rel="noreferrer" variant="dark">
          See the code ↗
        </Button>
        <Button href={GOOD_FIRST_ISSUES_URL} target="_blank" rel="noreferrer" variant="light">
          Contribute ↗
        </Button>
      </PageTop>

      <section className="ok-section bg-[var(--bg)]" aria-labelledby="principles-h">
        <div className="ok-wrap">
          <Kicker>Principles</Kicker>
          <Heading id="principles-h" className="mt-3">
            What we won’t <Accent>compromise on</Accent>
          </Heading>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {PRINCIPLES.map(({ title, body }, i) => (
              <li key={title} className={`ok-panel flex flex-col ${i === 1 ? "ok-panel-fill" : ""}`}>
                <span className="font-[family-name:var(--font-data)] text-[44px] font-black leading-[44px] tracking-[-2px] text-[var(--accent)]" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="ok-title mt-8">{title}</h3>
                <p className="ok-body mt-3">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ok-section bg-[var(--bg)]" aria-labelledby="ods-h">
        <div className="ok-wrap">
          <Pair
            split={[700, 499]}
            lean="fwd"
            dark="right"
            left={
              <div className="flex h-full flex-col">
                <Kicker>Open Dev Society</Kicker>
                <Heading id="ods-h" size="title" className="mt-4">
                  Born from a <Accent>simple frustration.</Accent>
                </Heading>
                <p className="ok-lead mt-6 max-w-[520px]">Why are powerful financial tools so expensive? OpenStock is our answer.</p>
                <p className="ok-body mt-4 max-w-[520px]">
                  We are a collective of developers, designers and financial enthusiasts working under the Open Dev Society banner. Our mission is to
                  democratise software by building high-quality, open-source alternatives to proprietary platforms.
                </p>
                <div className="mt-8 lg:mt-auto lg:pt-8">
                  <Button href="https://github.com/Open-Dev-Society" target="_blank" rel="noreferrer" variant="light">
                    Open Dev Society on GitHub ↗
                  </Button>
                </div>
              </div>
            }
            right={
              <div className="relative grid h-full min-h-[280px] place-items-center lg:min-h-[340px]">
                <div
                  className="ok-dotgrid-white absolute inset-0"
                  style={{ maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)" }}
                  aria-hidden="true"
                />
                <div className="relative size-[180px] md:size-[220px]">
                  <Image src="/assets/icons/odsLogo.svg" alt="Open Dev Society" fill className="object-contain" />
                </div>
              </div>
            }
          />
        </div>
      </section>
      <Footer />
    </FusionRoot>
  );
}
