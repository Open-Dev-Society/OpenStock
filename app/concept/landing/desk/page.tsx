import type { Metadata } from 'next';
import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from 'next/font/google';
import SiteFooter from '@/components/marketing/SiteFooter';
import DeskLanding from '@/components/concept/landing-desk/DeskLanding';

// Instrument Serif sets the headlines like a catalogue of fine instruments; Instrument Sans is
// its sober companion for reading; Plex Mono is the engineer's hand on the drawing's labels.
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--dk-serif', display: 'swap' });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--dk-sans', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--dk-mono', display: 'swap' });

// A design concept: not linked from the site and kept out of search
export const metadata: Metadata = {
    title: 'OpenStock · The desk',
    description: 'OpenStock, the free and open-source alternative to the Bloomberg Terminal, drawn as one instrument on a desk.',
    robots: { index: false, follow: false },
};

export default function DeskConceptPage() {
    return (
        <div className={`${serif.variable} ${sans.variable} ${mono.variable} dk-root min-h-dvh`}>
            <DeskLanding />
            {/* The live footer, so the paid sponsor band keeps its placement */}
            <SiteFooter />
        </div>
    );
}
