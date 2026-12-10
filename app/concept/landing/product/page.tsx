import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import SiteFooter from '@/components/marketing/SiteFooter';
import ProductLanding from '@/components/concept/landing-product/ProductLanding';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

// A design concept: not linked from the site and kept out of search
export const metadata: Metadata = {
    title: 'OpenStock · The product story',
    description: 'OpenStock, the free and open-source alternative to the Bloomberg Terminal and paid TradingView plans.',
    robots: { index: false, follow: false },
};

export default function ProductStoryPage() {
    return (
        <div className={`pl ${geist.variable} ${geistMono.variable} min-h-dvh bg-page`}>
            <ProductLanding />
            {/* The live footer, so the paid sponsor band keeps its placement */}
            <SiteFooter />
        </div>
    );
}
