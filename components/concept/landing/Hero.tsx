'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Github } from 'lucide-react';
import { REPO_URL } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { SimplePreview, TerminalPreview, useTicks } from './Preview';

type View = 'simple' | 'terminal';

export default function Hero({ stars, users }: { stars: string | null; users: string }) {
    const [view, setView] = useState<View>('simple');
    const ticks = useTicks();

    // The headline words are the switch
    const word = (v: View, label: string) => (
        <button type="button" onClick={() => setView(v)} aria-pressed={view === v} className={cn('lp-word', v === 'terminal' && 'font-mono tracking-[-0.06em]')}>{label}</button>
    );

    return (
        <section className="relative mx-auto max-w-[1200px] px-4 pt-12 sm:px-5 md:pt-16">
            <p className="kicker flex items-center gap-2 text-brand-ink"><span className="live-dot" /> Free and open source · AGPL-3.0</p>
            <h1 className="mt-6 text-[43px] font-bold leading-[1.06] tracking-[-0.045em] [word-spacing:0.04em] sm:text-[62px] lg:text-[80px]">
                {word('simple', 'Simple')} when you want it,<br className="hidden sm:block" /> a {word('terminal', 'terminal')} when you need it.
            </h1>
            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                <p className="max-w-[600px] text-[17px] leading-relaxed text-muted-foreground md:text-[19px]">
                    OpenStock is the open-source alternative to Bloomberg Terminal and to paid TradingView plans, built by Open Dev Society.
                    Nine markets, no subscription, and you can host it yourself.
                </p>
                <div className="flex flex-wrap gap-2">
                    <Link href="/sign-up" className="btn btn-primary h-12 px-6 text-[15px]">Get started free <ArrowRight /></Link>
                    <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn btn-ghost h-12 px-5 text-[15px]">
                        <Github /> GitHub {stars && <span className="num text-faint">{stars}</span>}
                    </a>
                </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
                <div role="group" aria-label="Preview view" className="lp-seg" data-view={view}>
                    <button type="button" aria-pressed={view === 'simple'} onClick={() => setView('simple')}>Simple</button>
                    <button type="button" aria-pressed={view === 'terminal'} onClick={() => setView('terminal')}>Terminal</button>
                </div>
                <p className="text-[13px] text-faint">
                    {view === 'simple' ? 'For everyone: prices, a chart and your list.' : 'For people who live in the keyboard.'}{' '}
                    <Link href="/concept" className="font-semibold text-brand-ink underline-offset-4 hover:underline">Open the live concept</Link>
                </p>
            </div>
            <div className="lp-window mt-3">
                <div key={view} className="lp-swap">
                    {view === 'simple' ? <SimplePreview ticks={ticks} /> : <TerminalPreview ticks={ticks} />}
                </div>
            </div>
            <p className="mt-3 text-[12px] text-faint">Design preview with simulated prices. <span className="num">{users}</span> registered users already use OpenStock.</p>
        </section>
    );
}
