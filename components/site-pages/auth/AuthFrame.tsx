import type { ReactNode } from 'react';
import { getSessionCookie } from 'better-auth/cookies';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Mark } from '@/components/site/frame';
import { LINKS } from '@/components/site/links';
import { getSession } from '@/lib/better-auth/auth';
import './auth.css';

/** Every auth page starts with this. `next` has been through safeNext. */
export async function leaveIfSignedIn(next: string | null = null) {
    if (!getSessionCookie(await headers())) return; // signed out: no need to open a database connection
    const session = await getSession();
    if (session?.user) redirect(next ?? '/dashboard');
}

/** For t.rich: the first sentence of a lead, in ink. */
export const bold = { b: (chunks: ReactNode) => <b>{chunks}</b> };

/** The kit's PageHead at half its height, so the form is on the first screen. The title's last word is in the accent. */
export function AuthHead({ title, lead }: { title: string; lead: ReactNode }) {
    const cut = title.lastIndexOf(' ') + 1;
    return (
        <div className="os-container os-rule-b grid min-[996px]:grid-cols-12">
            <Mark className="-bottom-[7px] -left-1.5" />
            <Mark className="-bottom-[7px] -right-1.5" />
            <h1 className="os-h1 os-rise px-[var(--cell)] pb-2 pt-6 min-[996px]:col-span-8 min-[996px]:self-center min-[996px]:py-8">
                {title.slice(0, cut)}
                <span className="os-accent">{title.slice(cut)}</span>
            </h1>
            <div className="os-rise flex flex-col px-[var(--cell)] pb-5 [--delay:90ms] min-[996px]:col-span-4 min-[996px]:justify-center min-[996px]:border-s min-[996px]:border-[var(--line)] min-[996px]:py-8">
                <p className="au-lead os-desc">{lead}</p>
            </div>
        </div>
    );
}

export async function Initiative() {
    const t = await getTranslations('OpenDevSocietyBranding');
    return (
        <a href={LINKS.openDevSociety} rel="noopener" className="os-label inline-flex min-h-11 items-center gap-2 self-start text-[var(--muted)] transition-colors duration-[var(--dur-short)] hover:text-[var(--ink)] motion-reduce:transition-none">
            {t('initiativeBy')}
            {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG, as in the footer */}
            <img src="/assets/icons/odsLogo.svg" alt="" width={24} height={24} className="size-6" />
            Open Dev Society
        </a>
    );
}
