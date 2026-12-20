import Sponsor from "@/components/site-pages/community/sponsor";
import { getRepoStats } from "@/lib/github";

export const metadata = {
    title: 'Sponsor OpenStock',
    description: 'Back free, open-source market data. Monthly tiers, one-time gifts, or talk with us about a partnership.',
};

export default async function SponsorPage() {
    return <Sponsor repo={await getRepoStats()} />;
}
