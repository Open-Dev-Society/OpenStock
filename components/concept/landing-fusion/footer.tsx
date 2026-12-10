import VectorWordmarkRaster from "@/components/concept/landing-fusion/ui/vector-wordmark-04";
import { bebas } from "@/components/concept/landing-fusion/fonts";
import LazyMount from "@/components/concept/landing-fusion/ui/shared/lazy-mount";

const B = "";
const G = "https://github.com/Open-Dev-Society/OpenStock";

const COLS = [
  {
    head: "App",
    links: [
      { label: "Get started", href: `${B}/sign-up` },
      { label: "Sign in", href: `${B}/sign-in` },
      { label: "Wall of love", href: `${B}/love` },
    ],
  },
  {
    head: "Open source",
    links: [
      { label: "GitHub repository", href: G },
      { label: "AGPL-3.0 license", href: `${G}/blob/main/LICENSE` },
    ],
  },
  {
    head: "Support us",
    links: [
      { label: "Become a sponsor", href: `${B}/sponsor` },
      { label: "Our partners", href: "#partners" },
      { label: "Our sponsors", href: "#sponsors" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-[var(--dark)] pt-16">
      <div className="ok-wrap">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="max-w-[300px] font-[family-name:var(--font-text)] text-[14px] leading-[18.2px] text-white/60">
              A free, open-source stock market app by Open Dev Society. Market numbers on this page are illustrative.
            </p>
          </div>
          {COLS.map((c) => (
            <nav key={c.head} aria-label={c.head}>
              <p className="ok-chip text-white">{c.head}</p>
              <ul className="mt-4 flex flex-col gap-1">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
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
        <p className="mt-12 border-t border-white/15 pt-6 font-[family-name:var(--font-text)] text-[14px] leading-[18.2px] text-white/60">
          © Open Dev Society · AGPL-3.0
        </p>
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
  );
}
