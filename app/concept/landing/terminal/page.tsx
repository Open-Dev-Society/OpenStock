import type { Metadata } from 'next';
import { Bricolage_Grotesque, Geist_Mono } from 'next/font/google';
import SiteFooter from '@/components/marketing/SiteFooter';
import Landing from '@/components/concept/landing-terminal/Landing';
import { formatCount, getRepoStats } from '@/lib/github';

const mono = Geist_Mono({ subsets: ['latin', 'latin-ext'], variable: '--tl-mono' });
const grotesk = Bricolage_Grotesque({ subsets: ['latin', 'latin-ext'], variable: '--tl-grotesk' });

// A design concept: not linked from the site and kept out of search
export const metadata: Metadata = {
    title: 'OpenStock · The page is a terminal',
    robots: { index: false, follow: false },
};

export default async function TerminalLandingPage() {
    const repo = await getRepoStats();
    return (
        <div className={`${mono.variable} ${grotesk.variable} bg-page`}>
            <Landing stars={repo ? formatCount(repo.stars) : null} forks={repo ? formatCount(repo.forks) : null} />
            {/* The live footer, so the paid sponsor band keeps its placement */}
            <div className="[&>footer]:mt-0">
                <SiteFooter />
            </div>
        </div>
    );
}
