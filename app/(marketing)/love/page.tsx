import PageTop from "@/components/site/legacy/PageTop";
import { Accent, Button } from "@/components/site/legacy/primitives";
import { Praise, SHARE_URL, Wall } from "@/components/site-pages/community/love";
import { SponsorClose } from "@/components/site-pages/community/shared";

export const metadata = {
    title: 'Wall of love',
    description: 'The sponsors and supporters behind OpenStock, and what people write, post and film about it.',
};

export default function LovePage() {
    return (
        <>
            <PageTop
                kicker="Wall of love"
                title={<>Thank you for keeping <Accent>OpenStock free.</Accent></>}
                lede="The sponsors who pay the bills, the supporters who chip in, and everyone who writes, posts or films something about it."
            >
                <Button href="/sponsor" variant="accent">Become a sponsor</Button>
                <Button href={SHARE_URL}>Post about OpenStock</Button>
            </PageTop>
            <Wall />
            <Praise />
            <SponsorClose>
                <Button href={SHARE_URL}>Post about OpenStock</Button>
            </SponsorClose>
        </>
    );
}
