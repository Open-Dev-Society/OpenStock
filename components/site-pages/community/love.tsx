// Plain <img> for sponsor logos, GitHub avatars and video thumbnails.
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Play } from "lucide-react";
import { Tweet } from "react-tweet";
import RailSection from "@/components/site/legacy/RailSection";
import { Accent, LinkArrow, ProductCard } from "@/components/site/legacy/primitives";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { Avatar, Head, SponsorLogo, tierName } from "@/components/site-pages/community/shared";
import styles from "@/components/site-pages/community/community.module.css";
import { REPO_URL } from "@/lib/constants";
import { ACTIVE_SPONSORS, PREVIOUS_SPONSORS, PREVIOUS_SUPPORTERS, type Sponsor } from "@/lib/sponsors";

// Workers' fetch sends no User-Agent, and the tweet syndication API answers 400 without one
const TWEET_FETCH = { headers: { "user-agent": "OpenStock" }, next: { revalidate: 86400 } };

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

type WallItem = { key: string; name: string; url: string; label: string; login?: string; sponsor: Sponsor | null; past?: Sponsor };

const WALL: WallItem[] = [
  ...ACTIVE_SPONSORS.map((s) => ({ key: s.slug, name: s.name, url: s.url, label: tierName(s.tier), sponsor: s })),
  ...PREVIOUS_SPONSORS.map((s) => {
    const label = `Past ${tierName(s.tier).toLowerCase()}`;
    return { key: s.slug, name: s.name, url: s.url, label: s.period ? `${label} · ${s.period}` : label, sponsor: null, past: s };
  }),
  ...PREVIOUS_SUPPORTERS.map((s) => ({ key: s.login, name: s.name, url: `https://github.com/${s.login}`, login: s.login, label: "Past supporter", sponsor: null })),
];

// Prefilled post for the share button. Keep it within X's 280 characters (the link counts as 23, an emoji as 2).
const SHARE_TEXT = `OpenStock: a free, open-source alternative to paid stock terminals.

TradingView charts, watchlists, a sector heatmap and ⌘K search across every exchange. No subscription, and you can self-host it.

Built by @ravixalgorithm and Open Dev Society 👇`;
export const SHARE_URL = `https://x.com/intent/post?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(REPO_URL)}`;
const EDIT_URL = `${REPO_URL}/edit/main/app/%28marketing%29/love/page.tsx`;

// Every chip one surface: black, a hairline, emerald on hover. Past names are greyed.
const chipClass = "mr-[12px] flex h-[64px] shrink-0 items-center gap-[12px] rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--bg)] px-[20px] transition-colors duration-150 hover:border-[var(--accent)]";

const ChipInner = ({ item }: { item: WallItem }) => (
  <>
    {item.login && <Avatar login={item.login} size={32} />}
    {(item.sponsor || item.past) && <SponsorLogo sponsor={(item.sponsor ?? item.past)!} size="sm" past={!item.sponsor} />}
    <span className="flex flex-col gap-[4px]">
      {item.login && <span className="ok-ui leading-none">{item.name}</span>}
      <span className="ok-chip leading-none !text-[var(--muted)]">{item.label}</span>
    </span>
  </>
);

// Copies after the first are decoration for the loop: hidden from screen readers and skipped by Tab, still clickable.
const Chip = ({ item, copy }: { item: WallItem; copy: boolean }) =>
  item.sponsor ? (
    <SponsorLink sponsor={item.sponsor} placement="love" tabIndex={copy ? -1 : undefined} className={chipClass}>
      <ChipInner item={item} />
    </SponsorLink>
  ) : (
    <a href={item.url} target="_blank" rel="noreferrer" tabIndex={copy ? -1 : undefined} className={chipClass}>
      <ChipInner item={item} />
    </a>
  );

// The global .marquee classes (app/globals.css): 4 copies, -50% drift, a wrapped still row under reduced motion
const MarqueeRow = ({ items, reverse }: { items: WallItem[]; reverse?: boolean }) => (
  <div className={`marquee-mask flex overflow-hidden ${reverse ? "is-extra" : ""}`}>
    <div className={`marquee ${reverse ? "is-reverse" : ""}`}>
      {[0, 1, 2, 3].map((copy) => (
        <div key={copy} className="flex shrink-0" aria-hidden={copy > 0 || undefined}>
          {items.map((item) => (
            <Chip key={item.key} item={item} copy={copy > 0} />
          ))}
          <Link href="/sponsor#tiers" tabIndex={copy > 0 ? -1 : undefined} className={`${chipClass} ok-ui gap-[8px] !text-[var(--accent)]`}>
            Your name here <LinkArrow />
          </Link>
        </div>
      ))}
    </div>
  </div>
);

export function Wall() {
  return (
    <RailSection className="relative z-[2] py-[40px] md:py-[48px]" aria-labelledby="wall-h">
      <div className="ok-wrap mb-[24px]">
        <h2 id="wall-h" className="ok-chip !text-[var(--muted)]">
          Sponsors and supporters
        </h2>
      </div>
      {/* full-bleed, except from 1680px where the gutters hold the Partner cards: then inside the content column */}
      <div className="flex flex-col gap-[12px] min-[1680px]:mx-auto min-[1680px]:max-w-[calc(var(--content)+var(--side)*2)] min-[1680px]:px-[var(--side)]">
        <MarqueeRow items={WALL} />
        <MarqueeRow items={[...WALL].reverse()} reverse />
      </div>
    </RailSection>
  );
}

const PraiseCard = ({ praise }: { praise: Praise }) => {
  // X posts are product UI from X: the rounded card on the emerald mat
  if (praise.kind === "post")
    return (
      <ProductCard className="mb-[24px] break-inside-avoid" cardClassName="overflow-hidden">
        <Tweet id={praise.id} fetchOptions={TWEET_FETCH} />
      </ProductCard>
    );
  if (praise.kind === "video")
    return (
      <a href={praise.url} target="_blank" rel="noreferrer" className="group mb-[24px] block break-inside-avoid overflow-hidden rounded-[var(--r-card)] border border-[var(--hairline-strong)] bg-[var(--bg)]">
        <span className="relative block aspect-video border-b border-[var(--hairline-strong)] bg-[var(--panel-fill)]">
          {praise.thumbnail && <img src={praise.thumbnail} alt="" loading="lazy" className="size-full object-cover" />}
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-[56px] place-items-center rounded-full bg-[var(--ink)] text-black transition-transform duration-150 group-hover:scale-105 motion-reduce:transition-none">
              <Play className="size-[20px] fill-current" aria-hidden />
            </span>
          </span>
        </span>
        <span className="block p-[24px]">
          <span className="ok-chip block !text-[var(--muted)]">Video · {praise.channel}</span>
          <span className="ok-ui-title mt-[12px] block">{praise.title}</span>
        </span>
      </a>
    );
  return (
    <a href={praise.url} target="_blank" rel="noreferrer" className="group mb-[24px] block break-inside-avoid rounded-[var(--r-card)] border border-[var(--hairline-strong)] bg-[var(--bg)] p-[24px] transition-colors hover:bg-[var(--panel-fill)]">
      <span className="ok-chip block !text-[var(--muted)]">Article · {praise.source}</span>
      <span className="ok-ui-title mt-[12px] block">{praise.title}</span>
      <span className="ok-ui mt-[16px] inline-flex items-center gap-[6px] !text-[var(--accent)]">
        Read on {praise.source} <LinkArrow external className="transition-transform group-hover:-translate-y-[2px] group-hover:translate-x-[2px]" />
      </span>
    </a>
  );
};

export function Praise() {
  return (
    <RailSection className="ok-section" aria-labelledby="praise-h">
      <div className="ok-wrap">
        <Head
          id="praise-h"
          kicker="In their words"
          title={<>What people say about <Accent>OpenStock</Accent></>}
          lede="Posts, videos and write-ups from people who found it, used it and told others."
        />
        <div className={`${styles.tweets} relative z-[2] columns-1 gap-[24px] md:columns-2 lg:columns-3`}>
          {PRAISE.map((praise) => (
            <PraiseCard key={praise.kind === "post" ? praise.id : praise.url} praise={praise} />
          ))}
        </div>
        <p className="ok-meta mt-[8px]">
          Made something about OpenStock?{" "}
          <a href={EDIT_URL} target="_blank" rel="noreferrer" className="ok-link">
            Add it to this page
          </a>
          .
        </p>
      </div>
    </RailSection>
  );
}
