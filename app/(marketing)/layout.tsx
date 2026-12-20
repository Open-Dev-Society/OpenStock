import SiteRoot from "@/components/site/SiteRoot";
import { ReleaseRow } from "@/components/site/ReleaseRow";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import SiteRails from "@/components/site/SiteRails";
import { getRepoStats } from "@/lib/github";

// The public site (components/site, scoped to SiteRoot's wrapper).
// No session read here: it made every public page (and every <Link> prefetch of one) a function call. The header shows
// "Dashboard" from a note the app leaves in the browser (components/site/signed-in.tsx).
export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
    const repo = await getRepoStats();

    return (
        <SiteRoot>
            <ReleaseRow />
            <SiteHeader stars={repo?.stars} />
            <SiteRails />
            <main>{children}</main>
            <SiteFooter />
        </SiteRoot>
    );
}
