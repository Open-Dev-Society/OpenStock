import { getRepoStats } from "@/lib/github";
import { fontVariables } from "@/components/concept/landing-fusion/fonts";
import Nav from "@/components/concept/landing-fusion/nav";
import Hero from "@/components/concept/landing-fusion/hero";
import Partners from "@/components/concept/landing-fusion/partners";
import Views from "@/components/concept/landing-fusion/views";
import Research from "@/components/concept/landing-fusion/research";
import Tracking from "@/components/concept/landing-fusion/tracking";
import OpenSource from "@/components/concept/landing-fusion/open-source";
import Love from "@/components/concept/landing-fusion/love";
import FaqClosing from "@/components/concept/landing-fusion/faq-closing";
import Footer from "@/components/concept/landing-fusion/footer";
import "./fusion.css";

// The landers-lab openstock-fusion page (capy.ai panels around context.dev product UI), in its section order.
// Each section sits in a box named for it, as the source's does, so "#partners" and the like land.
export default async function Fusion() {
  const repo = await getRepoStats();
  const sections = [
    ["nav", <Nav key="nav" />],
    ["hero", <Hero key="hero" />],
    ["partners", <Partners key="partners" />],
    ["views", <Views key="views" />],
    ["research", <Research key="research" />],
    ["tracking", <Tracking key="tracking" />],
    ["open-source", <OpenSource key="open-source" repo={repo} />],
    ["love", <Love key="love" />],
    ["faq-closing", <FaqClosing key="faq-closing" />],
    ["footer", <Footer key="footer" />],
  ] as const;
  return (
    <main className={`fusion min-h-screen ${fontVariables}`}>
      {sections.map(([id, section]) => (
        <div key={id} id={id} className="scroll-mt-24">
          {section}
        </div>
      ))}
    </main>
  );
}
