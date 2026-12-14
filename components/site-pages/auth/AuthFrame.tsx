import type { ReactNode } from "react";
import { Star } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Pair from "@/components/site/Pair";
import RailSection from "@/components/site/RailSection";
import { Accent, Heading, Lede } from "@/components/site/primitives";
import OpenDevSocietyBranding from "@/components/OpenDevSocietyBranding";
import "@/components/site-pages/auth/auth.css";

/* Decorative glimpse of what signing in opens (the real layout showed a product preview here). Values illustrative. */
const ROWS = [
  { sym: "AAPL", name: "Apple Inc.", price: "$189.20", ch: "+1.4%" },
  { sym: "NVDA", name: "NVIDIA Corp", price: "$182.40", ch: "+2.1%" },
  { sym: "SAP", name: "SAP SE", price: "€241.30", ch: "+0.8%" },
];

async function Founder() {
  const t = await getTranslations("AuthLayout");
  return (
    <div className="flex h-full flex-col gap-[40px]">
      <figure>
        <div className="flex gap-[2px] text-[var(--accent)]" role="img" aria-label={`5 ${t("starAlt")}`}>
          {[1, 2, 3, 4, 5].map((s) => (
            <Star key={s} aria-hidden fill="currentColor" strokeWidth={0} className="size-[16px]" />
          ))}
        </div>
        <blockquote className="ok-title mt-[20px]">{t("testimonialQuote")}</blockquote>
        <figcaption className="mt-[24px]">
          <cite className="ok-ui block font-[450] not-italic">- Ravi Pratap Singh (@ravixalgorithm)</cite>
          <span className="ok-meta block">{t("founderRole", { org: "@opendevsociety" })}</span>
        </figcaption>
      </figure>

      <div className="hidden lg:block" aria-hidden="true">
        <div className="po-mat">
          <div className="po-card p-[12px]">
            <ul className="ok-track">
              <li className="ok-tab !h-[32px]" data-active="true">Watchlist</li>
              <li className="ok-tab !h-[32px]">Alerts</li>
              <li className="ok-tab !h-[32px]">Digest</li>
            </ul>
            <ul className="mt-[8px]">
              {ROWS.map((r) => (
                <li key={r.sym} className="po-row flex items-center justify-between gap-[12px] px-[8px] py-[8px]">
                  <div className="min-w-0">
                    <p className="ok-ui font-[450]">{r.sym}</p>
                    <p className="ok-meta truncate">{r.name}</p>
                  </div>
                  <div className="text-end tabular-nums">
                    <p className="ok-ui">{r.price}</p>
                    <p className="ok-meta !text-[var(--accent)]">{r.ch}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-[8px] flex items-center gap-[12px] rounded-[var(--r-tab)] bg-[var(--tint-1)] px-[12px] py-[10px]">
              <span className="size-[8px] shrink-0 rounded-full bg-[var(--accent)]" />
              <p className="ok-ui min-w-0 flex-1 truncate">NVDA crossed its 50-day average</p>
              <span className="ok-pill">Emailed</span>
            </div>
            <p className="ok-axis px-[8px] pt-[8px]">Illustrative</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * An auth page in the public-site kit: Bebas title (last word in emerald) and mono lede, then a pair of panels: the
 * form on the emerald dot mat, and the founder's quote. The layout around it gives the header, rails and footer.
 */
export default async function AuthFrame({ title, lede, children }: { title: string; lede: string; children: ReactNode }) {
  const tBrand = await getTranslations("OpenDevSocietyBranding");
  const cut = title.lastIndexOf(" ");
  return (
    <RailSection line={false} className="ok-section">
      <div className="ok-wrap">
        <Heading as="h1" size="h1">
          {cut > 0 ? <>{title.slice(0, cut + 1)}<Accent>{title.slice(cut + 1)}</Accent></> : title}
        </Heading>
        <Lede className="mt-[16px] max-w-[560px]">{lede}</Lede>

        <Pair
          className="mt-[32px]"
          split={[690, 509]}
          fill="right"
          tone={{ side: "right", corner: "tr" }}
          left={
            <div className="flex h-full flex-col gap-[24px]">
              <div className="relative flex flex-1 flex-col justify-center rounded-[var(--r-inner)] bg-[var(--tint-1)] p-[6px] sm:p-[36px]">
                <div className="ok-dotgrid absolute inset-0 rounded-[var(--r-inner)] max-sm:hidden" aria-hidden="true" />
                <div className="relative mx-auto w-full max-w-[460px] rounded-[var(--r-inner)] bg-[var(--tint-2)] p-[6px]">
                  <div className="po-card p-[20px] sm:p-[28px]">{children}</div>
                </div>
              </div>
              <OpenDevSocietyBranding outerClassName="flex" className="whitespace-nowrap rounded-[8px] px-[12px] py-[2px] shadow-[inset_0_0_0_1px_var(--hairline-strong)]" style={{ fontSize: "14px" }} textColor="var(--body)" logoSize={28} text={tBrand("initiativeBy")} />
            </div>
          }
          right={<Founder />}
        />
      </div>
    </RailSection>
  );
}
