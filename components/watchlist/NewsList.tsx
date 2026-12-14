import { ArrowUpRight, Newspaper } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

export default function NewsList({ news }: { news: MarketNewsArticle[] }) {
    const t = useTranslations('NewsList');
    const format = useFormatter();
    if (news.length === 0) {
        return (
            <div className="empty-state">
                <span className="empty-icon"><Newspaper className="size-5" /></span>
                <h3>{t('emptyTitle')}</h3>
                <p>{t('emptyBody')}</p>
            </div>
        );
    }

    return (
        <ul className="row-list">
            {news.map((item) => (
                <li key={`${item.id}-${item.url}`}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3 px-3.5 py-3 transition-colors hover:bg-white/[0.03]">
                        <span className="mono mt-0.5 inline-flex h-[22px] w-16 flex-none items-center justify-center rounded-[6px] bg-white/[0.04] text-[11.5px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--line)]">{item.related || 'MKT'}</span>
                        <span className="min-w-0 flex-1">
                            <span dir="auto" className="line-clamp-2 font-semibold text-foreground group-hover:text-brand-ink transition-colors rtl:text-right">{item.headline}</span>
                            <span className="mt-1 block truncate text-[12.5px] text-faint">
                                {item.source}{item.datetime ? ` · ${format.relativeTime(item.datetime * 1000)}` : ''}
                            </span>
                        </span>
                        <ArrowUpRight className="mt-1 size-4 flex-none text-faint opacity-0 transition-opacity group-hover:opacity-100" />
                    </a>
                </li>
            ))}
        </ul>
    );
}
