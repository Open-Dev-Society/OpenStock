'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { pct } from './data';

// Keyed by tick, so each move replays the flash
export const Flash = ({ seq, dir, children, className }: { seq: number; dir: number; children: ReactNode; className?: string }) => (
    <span key={seq} className={cn('rounded-[3px] px-1 -mx-1', seq > 0 && (dir > 0 ? 'tick-up' : 'tick-down'), className)}>{children}</span>
);

export function Spark({ data, up, w = 72, h = 22 }: { data: number[]; up: boolean; w?: number; h?: number }) {
    const min = Math.min(...data), max = Math.max(...data), span = max - min || 1;
    const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 2 - ((v - min) / span) * (h - 4)]);
    const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const color = up ? 'var(--up)' : 'var(--down)';
    return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="shrink-0 overflow-visible" aria-hidden>
            <polygon points={`0,${h} ${line} ${w},${h}`} fill={color} opacity={0.1} />
            <polyline points={line} fill="none" stroke={color} strokeWidth={1.25} strokeLinejoin="round" />
            <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={1.8} fill={color} />
        </svg>
    );
}

export const Chg = ({ v, className }: { v: number; className?: string }) => (
    <span className={cn('font-mono tabular-nums', v >= 0 ? 'text-[var(--up)]' : 'text-[var(--down)]', className)}>{pct(v)}</span>
);


// Simple ⇄ Terminal switch, the same control in both views
export function ViewToggle({ view, onChange }: { view: 'simple' | 'terminal'; onChange: () => void }) {
    return (
        <div role="radiogroup" aria-label="View" className="flex shrink-0 rounded-full border border-[var(--line-strong)] bg-[var(--page)] p-0.5 text-[12px] font-semibold">
            {(['simple', 'terminal'] as const).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => view !== v && onChange()}
                    className={cn('rounded-full px-3 py-1 transition-colors', view === v ? 'bg-[var(--brand)] text-[var(--on-brand)]' : 'text-[var(--muted)] hover:text-[var(--text)]')}>
                    {v === 'simple' ? 'Simple' : 'Terminal'}
                </button>
            ))}
        </div>
    );
}

// A coloured initial, standing in for a company logo
export function Avatar({ sym, size = 36 }: { sym: string; size?: number }) {
    const hue = [...sym].reduce((h, c) => h + c.charCodeAt(0) * 37, 0) % 360;
    return (
        <span aria-hidden className="grid shrink-0 place-items-center rounded-full font-semibold"
            style={{ width: size, height: size, fontSize: size * 0.36, background: `oklch(0.32 0.06 ${hue})`, color: `oklch(0.9 0.08 ${hue})` }}>
            {sym.replace(/[^A-Z0-9]/g, '').slice(0, 2)}
        </span>
    );
}

// Rounded change pill for the simple view
export const Pill = ({ v, className }: { v: number; className?: string }) => (
    <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[12px] font-semibold tabular-nums', v >= 0 ? 'bg-[var(--up-soft)] text-[var(--up)]' : 'bg-[var(--down-soft)] text-[var(--down)]', className)}>
        {v >= 0 ? '▲' : '▼'} {pct(Math.abs(v)).replace('+', '')}
    </span>
);
