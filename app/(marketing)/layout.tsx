import SiteRoot from "@/components/site/SiteRoot";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import SiteRails from "@/components/site/SiteRails";
import { getRepoStats } from "@/lib/github";

// The public site in the fusion design (components/site, scoped to SiteRoot's wrapper: app/(root) never loads it).
// No session read here: it made every public page (and every <Link> prefetch of one) a function call.
// The header always shows the signed-out buttons; /sign-in and /sign-up send a signed-in visitor to /dashboard.
export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
    const repo = await getRepoStats();

    return (
        <SiteRoot>
            <SiteHeader stars={repo?.stars} />
            {/* the gutter sponsors span exactly this block, so they stop above the footer */}
            <div className="relative">
                <SiteRails />
                <main>{children}</main>
            </div>
            <SiteFooter />
        </SiteRoot>
    );
}
