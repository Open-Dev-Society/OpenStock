// Plain <img> for sponsor logos, GitHub avatars and video thumbnails, as the real page draws them.
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { Tweet } from "react-tweet";
import FusionRoot from "@/components/concept/fusion-kit/FusionRoot";
import Header from "@/components/concept/fusion-kit/Header";
import Footer from "@/components/concept/fusion-kit/Footer";
import { Accent, Button, Heading, Lede, ProductCard } from "@/components/concept/fusion-kit/primitives";
import PageTop, { Kicker } from "@/components/concept/redesign-community/PageTop";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { REPO_URL } from "@/lib/constants";
import { ACTIVE_SPONSORS, PREVIOUS_SPONSORS, PREVIOUS_SUPPORTERS, SPONSOR_TIERS, tierBorder, type Sponsor } from "@/lib/sponsors";

// A design concept of /love: not linked from the site and kept out of search
export const metadata: Metadata = {
  title: "Wall of love · Fusion concept",
  description: "The sponsors and supporters behind OpenStock, and what people write, post and film about it.",
  robots: { index: false, follow: false },
};

// Only real posts, videos and articles about OpenStock. X posts render live from X: add the post id, never its text.
type Praise =
  | { kind: "post"; id: string }
  | { kind: "video"; url: string; thumbnail?: string; title: string; channel: string }
  | { kind: "article"; url: string; title: string; source: string };

const PRAISE: Praise[] = [
  { kind: "post", id: "2047252137604948054" },
  { kind: "article", source: "Medium", title: "OpenStock — The Free, Open-Source Stock Market App Built for Everyone", url: "https://medium.com/coding-nexus/openstock-the-free-open-source-stock-market-app-built-for-everyone-af6ae05b87de" },
  { kind: "post", id: "1976950915253834116" },
  { kind: "article", source: "Bright Coding", title: "Stop Paying for Stock Data! OpenStock Is the Free Platform Devs Are Switching To", url: "https://www.blog.brightcoding.dev/2026/07/22/stop-paying-for-stock-data-openstock-is-the-free-platform-devs-are-switching-to" },
  { kind: "video", url: "https://www.youtube.com/watch?v=-RRCzE1sXOw", thumbnail: "https://i.ytimg.com/vi/-RRCzE1sXOw/hqdefault.jpg", title: "Open-Dev-Society/OpenStock, Gource visualisation", channel: "Gourcer" },
  { kind: "article", source: "Zhihu", title: "这个牛逼的股票市场平台，在 GitHub 上开源了。", url: "https://zhuanlan.zhihu.com/p/1963636115106951213" },
  { kind: "article", source: "HelloGitHub", title: "Free and Cool Stock Market App", url: "https://hellogithub.com/en/repository/Open-Dev-Society/OpenStock" },
  { kind: "post", id: "1975379365866430873" },
  { kind: "article", source: "PyShine", title: "OpenStock: An Open-Source Alternative to Expensive Market Platforms", url: "https://pyshine.com/OpenStock-Open-Source-Alternative-to-Expensive-Market-Platforms/" },
  { kind: "video", url: "https://www.bilibili.com/video/BV1GbH469Erp/", title: "Github 一周热点 #133: 免费的股票看板", channel: "IT咖啡馆 on bilibili" },
  { kind: "article", source: "CSDN", title: "【GitHub项目推荐--OpenStock：开源股票市场平台】", url: "https://blog.csdn.net/j8267643/article/details/153693153" },
  { kind: "article", source: "aibit", title: "OpenStock: Your Free Open-Source Market Platform Alternative", url: "https://aibit.im/en/article/openstock-your-free-open-source-market-platform-alternative" },
  { kind: "post", id: "2073376806154219883" },
  { kind: "article", source: "Juejin", title: "GitHub 热榜项目：日榜（2026-09-22）", url: "https://juejin.cn/post/7688170153797746726" },
  { kind: "article", source: "CSDN", title: "开源股票数据平台OpenStock：用Next.js+React构建的免费金融分析神器", url: "https://blog.csdn.net/libaiup/article/details/153052265" },
  { kind: "article", source: "daily.dev", title: "OpenStock is an open-source alternative to expensive market platforms", url: "https://daily.dev/posts/openstock-is-an-open-source-alternative-to-expensive-market-platforms--0cijqlabk" },
];

type WallItem = { name: string; url: string; label: string; logo?: string; iconOnly?: boolean; avatar?: string; sponsor?: Sponsor };

// "Partner", "Company", or "Sponsor" when no tier is recorded
const tierLabel = (s: Sponsor) => SPONSOR_TIERS.find((t) => t.id === s.tier)?.name ?? "Sponsor";

const WALL: WallItem[] = [
  ...ACTIVE_SPONSORS.map((s) => ({ name: s.name, url: s.url, logo: s.logo, iconOnly: s.iconOnly, label: tierLabel(s), sponsor: s })),
  ...PREVIOUS_SPONSORS.map((s) => {
    const label = `Past ${tierLabel(s).toLowerCase()}`;
    return { name: s.name, url: s.url, logo: s.logo, iconOnly: s.iconOnly, label: s.period ? `${label} · ${s.period}` : label };
  }),
  ...PREVIOUS_SUPPORTERS.map((s) => ({ name: s.name, url: `https://github.com/${s.login}`, avatar: `https://github.com/${s.login}.png?size=64`, label: "Past supporter" })),
];

// Prefilled post for the share button. Keep it within X's 280 characters (the link counts as 23, an emoji as 2).
const SHARE_TEXT = `OpenStock: a free, open-source alternative to paid stock terminals.

TradingView charts, watchlists, a sector heatmap and ⌘K search across every exchange. No subscription, and you can self-host it.

Built by @ravixalgorithm and Open Dev Society 👇`;
const SHARE_URL = `https://x.com/intent/post?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(REPO_URL)}`;
const EDIT_URL = `${REPO_URL}/edit/main/app/%28marketing%29/love/page.tsx`;

// A wall tile: square, on black. Active sponsors carry their tier colour as the border; everyone past is quieter.
const chipClass = "mr-3 flex h-16 shrink-0 items-center gap-3 border-2 bg-[var(--dark-card)] px-5 transition-colors duration-150 hover:bg-[#1d1d1d]";

const ChipInner = ({ item }: { item: WallItem }) => (
  <>
    {item.avatar && <img src={item.avatar} alt="" width={32} height={32} loading="lazy" className="size-8 rounded-full grayscale" />}
    {item.logo && <img src={item.logo} alt={item.iconOnly ? "" : item.name} className={`h-6 w-auto ${item.sponsor ? "" : "opacity-60 grayscale"}`} />}
    <span className="flex flex-col gap-1">
      {(!item.logo || item.iconOnly) && <span className="font-[family-name:var(--font-display)] text-[20px] leading-[18px] text-white">{item.name}</span>}
      <span className="ok-chip leading-none !text-white/55">{item.label}</span>
    </span>
  </>
);

// Copies after the first are decoration for the loop: hidden from screen readers and skipped by Tab, still clickable.
const Chip = ({ item, copy }: { item: WallItem; copy: boolean }) =>
  item.sponsor ? (
    <SponsorLink
      sponsor={item.sponsor}
      placement="love"
      tabIndex={copy ? -1 : undefined}
      className={chipClass}
      style={{ borderColor: item.sponsor.tier ? tierBorder(item.sponsor.tier) : "rgba(255,255,255,0.2)" }}
    >
      <ChipInner item={item} />
    </SponsorLink>
  ) : (
    <a href={item.url} target="_blank" rel="noreferrer" tabIndex={copy ? -1 : undefined} className={`${chipClass} border-white/15`}>
      <ChipInner item={item} />
    </a>
  );

const MarqueeRow = ({ items, reverse }: { items: WallItem[]; reverse?: boolean }) => (
  <div className={`marquee-mask flex overflow-hidden ${reverse ? "is-extra" : ""}`}>
    <div className={`marquee ${reverse ? "is-reverse" : ""}`}>
      {[0, 1, 2, 3].map((copy) => (
        <div key={copy} className="flex shrink-0" aria-hidden={copy > 0 || undefined}>
          {items.map((item) => (
            <Chip key={item.name} item={item} copy={copy > 0} />
          ))}
          <a
            href="/sponsor#tiers"
            tabIndex={copy > 0 ? -1 : undefined}
            className="cm-slot mr-3 flex h-16 shrink-0 items-center border-2 border-dashed border-white/40 px-5 font-[family-name:var(--font-display)] text-[20px] leading-[20px] text-white/80 transition-colors hover:text-white"
          >
            Your name here →
          </a>
        </div>
      ))}
    </div>
  </div>
);

const PraiseCard = ({ praise }: { praise: Praise }) => {
  // X posts are product UI from X: the rounded card on the cobalt mat
  if (praise.kind === "post")
    return (
      <ProductCard className="mb-6 break-inside-avoid" cardClassName="overflow-hidden">
        <Tweet id={praise.id} fetchOptions={{ next: { revalidate: 86400 } }} />
      </ProductCard>
    );
  if (praise.kind === "video")
    return (
      <a href={praise.url} target="_blank" rel="noreferrer" className="group mb-6 block break-inside-avoid border-2 border-black bg-white">
        <div className="relative aspect-video border-b-2 border-black bg-[var(--panel-fill)] ok-dotgrid">
          {praise.thumbnail && <img src={praise.thumbnail} alt="" loading="lazy" className="size-full object-cover" />}
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-14 place-items-center border-2 border-black bg-white shadow-[-3px_3px_0_0_#000000] transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transition-none">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 4.5v15l13-7.5z" />
              </svg>
            </span>
          </span>
        </div>
        <div className="p-6">
          <p className="ok-chip text-[var(--muted)]">Video · {praise.channel}</p>
          <p className="ok-ui-title mt-3">{praise.title}</p>
        </div>
      </a>
    );
  return (
    <a href={praise.url} target="_blank" rel="noreferrer" className="group mb-6 block break-inside-avoid border-2 border-black bg-white p-6 transition-colors hover:bg-[var(--tint-1)]">
      <p className="ok-chip text-[var(--muted)]">Article · {praise.source}</p>
      <p className="ok-ui-title mt-3">{praise.title}</p>
      <span className="ok-ui mt-4 inline-block text-[var(--accent)] underline underline-offset-4">Read on {praise.source} ↗</span>
    </a>
  );
};

export default function LoveConceptPage() {
  return (
    <FusionRoot>
      <Header />
      <PageTop
        kicker="Wall of love"
        title={
          <>
            Thank you for keeping <Accent>OpenStock free.</Accent>
          </>
        }
        lede="The sponsors who pay the bills, the supporters who chip in, and everyone who writes, posts or films something about it."
      >
        <Button href="/sponsor" variant="dark">
          Become a sponsor →
        </Button>
        <Button href={SHARE_URL} target="_blank" rel="noreferrer" variant="light">
          Post about OpenStock ↗
        </Button>
      </PageTop>

      <section className="bg-[var(--dark)] py-10 md:py-12" aria-labelledby="wall-h">
        <div className="ok-wrap mb-6">
          <h2 id="wall-h" className="font-[family-name:var(--font-display)] text-[32px] leading-[32px] text-white md:text-[40px] md:leading-[40px]">
            Sponsors and supporters
          </h2>
        </div>
        <div className="flex flex-col gap-3">
          <MarqueeRow items={WALL} />
          <MarqueeRow items={[...WALL].reverse()} reverse />
        </div>
      </section>

      <section className="ok-section bg-[var(--bg)]" aria-labelledby="praise-h">
        <div className="ok-wrap">
          <Kicker>In their words</Kicker>
          <Heading id="praise-h" className="mt-3">
            What people say about <Accent>OpenStock</Accent>
          </Heading>
          <Lede className="mt-4 max-w-[640px]">Posts, videos and write-ups from people who found it, used it and told others.</Lede>
          <div className="cm-tweets mt-8 columns-1 gap-6 md:columns-2 lg:columns-3">
            {PRAISE.map((praise) => (
              <PraiseCard key={praise.kind === "post" ? praise.id : praise.url} praise={praise} />
            ))}
          </div>
          <p className="ok-meta mt-2">
            Made something about OpenStock?{" "}
            <a href={EDIT_URL} target="_blank" rel="noreferrer" className="text-[var(--accent)] underline underline-offset-4">
              Add it to this page
            </a>
            .
          </p>
        </div>
      </section>
      <Footer />
    </FusionRoot>
  );
}
