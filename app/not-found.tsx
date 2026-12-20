import NotFound from "@/components/site-pages/NotFound";
import MarketingLayout from "./(marketing)/layout";

export const metadata = { title: "Page not found | OpenStock" };

// An address no page has: the root layout alone is around it, so it brings the public site's header and footer.
export default function UnknownPage() {
    return <MarketingLayout><NotFound /></MarketingLayout>;
}
