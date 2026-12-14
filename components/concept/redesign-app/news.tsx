import { ArrowUpRight } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { getNews } from "@/lib/actions/finnhub.actions";
import { Empty } from "@/components/concept/redesign-app/ui";

/** Company news for the symbols you watch, or general market news (components/watchlist/NewsList.tsx, same getNews). */
export async function NewsList({ symbols, limit = 6 }: { symbols: string[]; limit?: number }) {
  const [news, t, format] = await Promise.all([getNews(symbols).catch(() => [] as MarketNewsArticle[]), getTranslations("NewsList"), getFormatter()]);
  if (news.length === 0) return <Empty title={t("emptyTitle")} body={t("emptyBody")} />;
  return (
    <ul className="fa-rows">
      {news.slice(0, limit).map((item) => (
        <li key={`${item.id}-${item.url}`}>
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3 px-3.5 py-2.5 transition-colors hover:bg-[var(--bg)]">
            <span className="fa-pill ok-num mt-0.5 w-[60px] shrink-0 justify-center !text-[11px]">{item.related || "MKT"}</span>
            <span className="min-w-0 flex-1">
              <span dir="auto" className="line-clamp-2 text-[13.5px] font-medium leading-[19px] text-[var(--ink)] group-hover:text-[var(--accent)] rtl:text-right">{item.headline}</span>
              <span className="mt-0.5 block truncate text-[12px] text-[var(--subtle)]">
                {item.source}{item.datetime ? ` · ${format.relativeTime(item.datetime * 1000)}` : ""}
              </span>
            </span>
            <ArrowUpRight className="mt-0.5 size-4 flex-none text-[var(--subtle)] opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" />
          </a>
        </li>
      ))}
    </ul>
  );
}
