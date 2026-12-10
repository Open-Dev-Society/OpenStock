import { getRepoStats } from "@/lib/github";
import FusionRoot from "@/components/concept/fusion-kit/FusionRoot";
import Header from "@/components/concept/fusion-kit/Header";
import RailSection from "@/components/concept/fusion-kit/RailSection";
import Hero from "@/components/concept/landing-fusion/hero";
import Partners from "@/components/concept/landing-fusion/partners";
import Views from "@/components/concept/landing-fusion/views";
import Research from "@/components/concept/landing-fusion/research";
import Tracking from "@/components/concept/landing-fusion/tracking";
import OpenSource from "@/components/concept/landing-fusion/open-source";
import Love from "@/components/concept/landing-fusion/love";
import FaqClosing from "@/components/concept/landing-fusion/faq-closing";
import Footer from "@/components/concept/fusion-kit/Footer";
import "./landing.css";

// The landers-lab openstock-fusion page (capy.ai panels around context.dev product UI), in its section order.
// Each section sits in a box named for it, as the source's does, so "#partners" and the like land.
export default async function Fusion() {
  const repo = await getRepoStats();
  const sections = [
    ["nav", <Header key="nav" homeHref="#top" />],
    ["hero", <Hero key="hero" />],
    ["partners", <Partners key="partners" />],
    ["views", <Views key="views" />],
    ["research", <Research key="research" />],
    ["tracking", <Tracking key="tracking" />],
    ["open-source", <OpenSource key="open-source" repo={repo} />],
    ["love", <Love key="love" />],
    ["faq-closing", <FaqClosing key="faq-closing" />],
    ["footer", <Footer key="footer" sponsorBand={false} partnersHref="#partners" />],
  ] as const;
  return (
    <FusionRoot>
      {sections.map(([id, section]) => (
        // rails: a hairline on every boundary below the hero; the hero carries the dot streams
        <RailSection key={id} as="div" id={id} className="scroll-mt-24" line={id !== "nav" && id !== "hero"} streams={id === "hero"}>
          {section}
        </RailSection>
      ))}
    </FusionRoot>
  );
}
