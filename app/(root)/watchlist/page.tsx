import { Suspense } from 'react';
import { Plus } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { getUserWatchlist } from '@/lib/actions/watchlist.actions';
import { getUserAlerts } from '@/lib/actions/alert.actions';
import { alertsEnabled } from '@/lib/market-data';
import { getNews, getWatchlistData } from '@/lib/actions/finnhub.actions';
import { getWatchlistLists } from '@/lib/actions/watchlist-lists.actions';
import WatchlistTable from '@/components/watchlist/WatchlistTable';
import AlertsPanel from '@/components/watchlist/AlertsPanel';
import NewsList from '@/components/watchlist/NewsList';
import NamedListTabs from '@/components/watchlist/NamedListTabs';
import NamedListTable from '@/components/watchlist/NamedListTable';
import AddToListButton from '@/components/watchlist/AddToListButton';
import Panel from '@/components/Panel';
import { LocalizedDataFreshness } from '@/components/DataFreshness';
import { SearchButton } from '@/components/SearchCommand';

const RowsSkeleton = ({ rows = 4 }: { rows?: number }) => (
    <div className="row-list" aria-busy="true">
        {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="flex h-[52px] items-center gap-3 px-3">
                <span className="skeleton size-[30px]" />
                <span className="skeleton h-3.5 flex-1" />
                <span className="skeleton h-3.5 w-20" />
            </div>
        ))}
    </div>
);

async function Symbols({ items, lists }: { items: { symbol: string; company: string }[]; lists: { id: string; name: string }[] }) {
    const rows = await getWatchlistData(items.map((i) => i.symbol));
    // Quote sources without a company name (crypto, some non-US listings) fall back to the name saved with the star
    const saved = new Map(items.map((i) => [i.symbol, i.company]));
    return <WatchlistTable initialRows={rows.map((r) => (r.name === r.symbol && saved.get(r.symbol) ? { ...r, name: saved.get(r.symbol)! } : r))} lists={lists} />;
}

async function News({ symbols }: { symbols: string[] }) {
    return <NewsList news={await getNews(symbols).catch(() => [] as MarketNewsArticle[])} />;
}

// DB reads render first; everything from Finnhub streams in behind skeletons.
export default async function WatchlistPage({ searchParams }: { searchParams: Promise<{ list?: string }> }) {
    const [params, items, alerts, lists, t] = await Promise.all([
        searchParams,
        getUserWatchlist(),
        getUserAlerts(),
        getWatchlistLists(),
        getTranslations('WatchlistPage'),
    ]);
    const symbols: string[] = items.map((item: { symbol: string }) => item.symbol);
    const activeAlerts = alerts.filter((a: { triggered?: boolean }) => !a.triggered).length;
    // The selection lives in the URL, so a list is linkable and the table below can be a server component.
    const active = lists.find((list) => list.id === params.list) ?? null;
    const listOptions = lists.map(({ id, name }) => ({ id, name }));

    return (
        <>
            <header className="page-head ruled">
                <div>
                    <h1 className="page-title">{t.rich('title', { accent: (chunks) => <span className="accent">{chunks}</span> })}</h1>
                    <p className="page-sub flex flex-wrap items-baseline gap-x-2 tabular-nums">
                        {t('symbolCount', { count: symbols.length })} <span aria-hidden>·</span> <LocalizedDataFreshness />
                    </p>
                </div>
                <SearchButton className="btn btn-primary"><Plus /> {t('addSymbol')}</SearchButton>
            </header>

            <Panel
                title={t('listsTitle')}
                action={active ? <AddToListButton listId={active.id} listName={active.name} /> : undefined}
            >
                <NamedListTabs lists={lists} activeId={active?.id ?? null} starredCount={symbols.length} />
                {active && (
                    <Suspense fallback={<RowsSkeleton rows={Math.max(1, Math.min(active.count, 6))} />}>
                        <NamedListTable listId={active.id} listName={active.name} symbols={active.symbols} />
                    </Suspense>
                )}
            </Panel>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
                <div className="flex min-w-0 flex-col gap-4">
                    <Panel title={t('symbolsTitle')} bodyClassName="overflow-hidden">
                        <Suspense fallback={<RowsSkeleton rows={Math.max(1, Math.min(symbols.length, 6))} />}>
                            <Symbols items={items} lists={listOptions} />
                        </Suspense>
                    </Panel>
                </div>

                <div className="flex min-w-0 flex-col gap-4">
                    <Panel title={t('alertsTitle')} sub={alertsEnabled ? t('alertsSubActive', { count: activeAlerts }) : t('alertsSubCloud')}>
                        <AlertsPanel alerts={alerts} />
                    </Panel>
                    <Panel title={t('newsTitle')}>
                        <Suspense fallback={<RowsSkeleton />}>
                            <News symbols={symbols} />
                        </Suspense>
                    </Panel>
                </div>
            </div>
        </>
    );
}
