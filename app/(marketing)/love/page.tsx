import { Button } from "@/components/site/controls";
import { LINKS } from "@/components/site/links";
import { PageHead } from "@/components/site/page-head";
import { BackersWall } from "@/components/site-pages/love/BackersWall";
import { PraiseWall } from "@/components/site-pages/love/PraiseWall";
import { SHARE_URL } from "@/components/site-pages/love/share";

export const metadata = {
    title: 'Wall of love',
    description: 'The sponsors and supporters behind OpenStock, and what people write, post and film about it.',
};

export default function LovePage() {
    return (
        <>
            <PageHead
                title="Thank you for keeping"
                accent="OpenStock free."
                lead={<><b>This is for the people behind it.</b> The sponsors who pay the bills, the supporters who chip in, and everyone who writes, posts or films something about it.</>}
            >
                <Button href={LINKS.sponsor}>Become a sponsor</Button>
                <Button href={SHARE_URL} variant="secondary">Post about OpenStock</Button>
            </PageHead>
            <BackersWall index={1} total={2} />
            <PraiseWall index={2} total={2} />
        </>
    );
}
