import type { Metadata } from 'next';
import { Bodoni_Moda, IBM_Plex_Sans_Condensed, Newsreader } from 'next/font/google';
import SiteFooter from '@/components/marketing/SiteFooter';
import Broadsheet from '@/components/concept/landing-broadsheet/Broadsheet';

// Display serif for the masthead and heads, a news text serif for reading, a condensed sans for the agate tables
const display = Bodoni_Moda({ subsets: ['latin'], axes: ['opsz'], style: ['normal', 'italic'], variable: '--bs-display' });
const text = Newsreader({ subsets: ['latin'], axes: ['opsz'], style: ['normal', 'italic'], variable: '--bs-text' });
const agate = IBM_Plex_Sans_Condensed({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--bs-agate' });

// A design concept: not linked from the site and kept out of search
export const metadata: Metadata = {
    title: 'The OpenStock · Broadsheet concept',
    description: 'OpenStock, the free and open-source market terminal, as the front page of a financial newspaper.',
    robots: { index: false, follow: false },
};

export default function BroadsheetConceptPage() {
    return (
        <div className={`${display.variable} ${text.variable} ${agate.variable} min-h-dvh bg-page`}>
            <Broadsheet />
            {/* The live footer, so the paid sponsor band keeps its placement */}
            <SiteFooter />
        </div>
    );
}
