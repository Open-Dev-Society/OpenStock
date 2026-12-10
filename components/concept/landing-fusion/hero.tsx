import DottedOffsetButton from "@/components/concept/landing-fusion/ui/dotted-offset-button";
import HeroRun from "@/components/concept/landing-fusion/ui/hero/hero-run";

const B = "";
const G = "https://github.com/Open-Dev-Society/OpenStock";

export default function Hero() {
  return (
    <section id="top" className="bg-[var(--bg)] pb-[var(--sec-bottom)] pt-10 md:pt-14">
      <div className="ok-wrap">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="ok-h1">
              Markets, minus
              <br />
              <span className="relative inline-block">
                the paywall.
                <svg viewBox="0 0 220 24" preserveAspectRatio="none" className="pointer-events-none absolute left-[-4px] top-[44%] h-[0.3em] w-[calc(100%+8px)]" aria-hidden="true">
                  <path className="ok-strike" d="M2 16 C50 8 90 14 130 9 S190 6 218 10" fill="none" stroke="#2563eb" strokeWidth="6" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="ok-lead mt-6 max-w-[469px]">
              A free, open-source stock market app for nine markets. Charts, research and alerts, no terminal seat.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 lg:pb-[2px]">
            <span className="inline-block rounded-[8px] shadow-[-2px_2px_0_0_#000000]">
              <DottedOffsetButton
                label="Get started, free →"
                link={`${B}/sign-up`}
                font={{ fontFamily: "var(--fx-rethink)", fontWeight: 400, fontSize: 16, lineHeight: "24px", letterSpacing: "0em", textAlign: "left" }}
                padding="10px 14px 10px 14px"
                rounded={8}
                colors={{ fill: "#2563eb", hoverFill: "#2563eb", textColor: "#ffffff", hoverTextColor: "#ffffff" }}
                border={{ borderColor: "#000000", borderStyle: "solid", borderWidth: 1 }}
                hover={{ fill: "#2563eb", textColor: "#ffffff", borderColor: "#000000", rounded: 8, offsetX: -2, offsetY: 2 }}
                shadow={{ color: "#000000" }}
                addIcon={false}
              />
            </span>
            <a href={G} className="ok-btn ok-btn-light min-h-11">
              Star on GitHub ↗
            </a>
          </div>
        </div>
        <HeroRun />
        <p className="ok-meta mt-3">All market numbers on this page are illustrative.</p>
      </div>
    </section>
  );
}
