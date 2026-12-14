import { BackedBy, Placements, SponsorFaq, SponsorHero, Tiers, Transparency } from "@/components/site-pages/community/sponsor";
import { getRepoStats } from "@/lib/github";

export const metadata = {
    title: 'Sponsor OpenStock',
    description: 'Back free, open-source market data. Monthly tiers, one-time gifts, or talk with us about a partnership.',
};

export default async function SponsorPage() {
    const repo = await getRepoStats();
    return (
        <>
            <SponsorHero repo={repo} />
            <BackedBy />
            <Tiers />
            <Transparency />
            <Placements />
            <SponsorFaq />
        </>
    );
}
