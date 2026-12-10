'use client';

import { useCallback, useEffect, useState } from 'react';
import Dashboard from './Dashboard';
import Terminal from './Terminal';
import { useFeed, useNow } from './feed';
import { useWorkspace } from './store';

type View = 'simple' | 'terminal';
const KEY = 'openstock:concept-view';

// One feed and one chosen stock for both views, so switching keeps your place
export default function ConceptApp() {
    const feed = useFeed();
    const now = useNow();
    const w = useWorkspace();
    const [sym, setSym] = useState('NVDA');
    const [view, setView] = useState<View>('simple');

    // ?view=terminal wins, then the last view used
    useEffect(() => {
        const fromUrl = new URLSearchParams(location.search).get('view');
        const saved = localStorage.getItem(KEY);
        const v = fromUrl === 'terminal' || fromUrl === 'simple' ? fromUrl : saved === 'terminal' ? 'terminal' : null;
        if (v) setView(v);
    }, []);

    const switchTo = useCallback((v: View) => {
        setView(v);
        localStorage.setItem(KEY, v);
        const url = new URL(location.href);
        url.searchParams.set('view', v);
        history.replaceState(null, '', url);
        window.scrollTo({ top: 0 });
    }, []);

    return view === 'terminal'
        ? <Terminal feed={feed} now={now} w={w} sym={sym} setSym={setSym} onSimple={() => switchTo('simple')} />
        : <Dashboard feed={feed} now={now} w={w} sym={sym} setSym={setSym} onTerminal={() => switchTo('terminal')} />;
}
