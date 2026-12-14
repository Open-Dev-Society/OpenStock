import { getRepoStats } from "@/lib/github";
import FusionRoot from "@/components/concept/fusion-kit/FusionRoot";
import Header from "@/components/concept/fusion-kit/Header";
import RailSection from "@/components/concept/fusion-kit/RailSection";
import Ticker, { type Tick } from "@/components/concept/fusion-kit/Ticker";
import Hero from "@/components/concept/landing-fusion/hero";
import Partners from "@/components/concept/landing-fusion/partners";
import Views from "@/components/concept/landing-fusion/views";
import Research from "@/components/concept/landing-fusion/research";
import Tracking from "@/components/concept/landing-fusion/tracking";
import OpenSource from "@/components/concept/landing-fusion/open-source";
import FaqClosing from "@/components/concept/landing-fusion/faq-closing";
import Footer from "@/components/concept/fusion-kit/Footer";

// The tape across the top: one symbol from each market. Illustrative prices, and it says so.
const TAPE: Tick[] = [
  { sym: "AAPL", price: "189.20", move: "+1.4%" },
  { sym: "NVDA", price: "182.40", move: "+2.1%" },
  { sym: "RELIANCE", price: "₹1,412.60", move: "−0.3%" },
  { sym: "SAP", price: "€241.30", move: "+0.8%" },
  { sym: "SHOP", price: "C$158.20", move: "+0.6%" },
  { sym: "BHP", price: "A$43.10", move: "−0.9%" },
  { sym: "2222.SR", price: "SAR 27.40", move: "+0.2%" },
  { sym: "PKO.WA", price: "zł 68.90", move: "−0.4%" },
  { sym: "BTC/USD", price: "96,420", move: "+1.7%" },
  { sym: "EUR/USD", price: "1.0842", move: "−0.1%" },
  { sym: "MSFT", price: "421.70", move: "+0.5%" },
  { sym: "TSLA", price: "248.10", move: "−1.2%" },
];

// The landing: the tape, the certificate and the app running under it, then the app's two views and nine markets,
// the partners who keep it free, research, what is yours, the open code, questions and the closing certificate.
// Each section sits in a box named for it, so "#partners" and the like land.
export default async function Fusion() {
  const repo = await getRepoStats();
  const sections = [
    ["hero", <Hero key="hero" />],
    ["views", <Views key="views" />],
    ["partners", <Partners key="partners" />],
    ["research", <Research key="research" />],
    ["tracking", <Tracking key="tracking" />],
    ["open-source", <OpenSource key="open-source" repo={repo} />],
    ["faq-closing", <FaqClosing key="faq-closing" />],
  ] as const;
  return (
    <FusionRoot>
      <Header homeHref="#top" />
      <Ticker items={TAPE} />
      {sections.map(([id, section]) => (
        <RailSection key={id} as="div" id={id} className="scroll-mt-24" line={id !== "hero"} streams={id === "hero"}>
          {section}
        </RailSection>
      ))}
      <Footer sponsorBand={false} partnersHref="#partners" />
    </FusionRoot>
  );
}
