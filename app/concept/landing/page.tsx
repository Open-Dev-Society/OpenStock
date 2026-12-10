import type { Metadata } from 'next';
import SiteFooter from '@/components/marketing/SiteFooter';
import Landing from '@/components/concept/landing/Landing';

// A design concept: not linked from the site and kept out of search
export const metadata: Metadata = {
    title: 'OpenStock · Landing concept',
    robots: { index: false, follow: false },
};

export default function LandingConceptPage() {
    return (
        <div className="min-h-dvh bg-page">
            <Landing />
            {/* The live footer, so the paid sponsor band keeps its placement */}
            <SiteFooter />
        </div>
    );
}
