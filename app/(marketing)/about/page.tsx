import Image from 'next/image';
import PageTop from '@/components/site/legacy/PageTop';
import Pair from '@/components/site/legacy/Pair';
import RailSection from '@/components/site/legacy/RailSection';
import { Accent, Board, Button, Heading, Kicker } from '@/components/site/legacy/primitives';
import { Head, SponsorClose } from '@/components/site-pages/community/shared';
import { GOOD_FIRST_ISSUES_URL, REPO_URL } from '@/lib/constants';

export const metadata = {
    title: 'About | OpenStock',
    description: 'The story behind OpenStock and the Open Dev Society.',
};

const PRINCIPLES = [
    { title: 'Open access', body: 'No paywall on the core. Charts, watchlists and research stay free for everyone, and self-hosting unlocks everything.' },
    { title: 'Open source', body: 'Fully transparent codebase. Audit our algorithms, contribute features, and build with us.' },
    { title: 'Community driven', body: 'Powered by donations and volunteers. We answer to our users, not shareholders.' },
];

export default function AboutPage() {
    return (
        <>
            <PageTop
                kicker="About"
                title={<>Tools for <Accent>everyone.</Accent></>}
                lede="We believe financial intelligence shouldn’t be locked behind paywalls. OpenStock is built by the community, for the community."
            >
                <Button href={REPO_URL} variant="accent">See the code</Button>
                <Button href={GOOD_FIRST_ISSUES_URL}>Contribute</Button>
            </PageTop>

            <RailSection className="ok-section" aria-labelledby="principles-h">
                <div className="ok-wrap">
                    <Head id="principles-h" kicker="Principles" title={<>What we won’t <Accent>compromise on</Accent></>} />
                    <Board cols={3}>
                        {PRINCIPLES.map(({ title, body }, i) => (
                            <div key={title} className={`flex flex-col p-[24px] ${i === 1 ? 'fill' : ''}`}>
                                <span className="ok-num font-[family-name:var(--font-mono)] text-[13px] text-[var(--muted)]" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                                <h3 className="ok-title mt-[20px]">{title}</h3>
                                <p className="ok-body mt-[12px]">{body}</p>
                            </div>
                        ))}
                    </Board>
                </div>
            </RailSection>

            <RailSection className="ok-section" aria-labelledby="ods-h">
                <div className="ok-wrap">
                    <Pair
                        split={[700, 499]}
                        fill="right"
                        left={
                            <div className="flex h-full flex-col">
                                <Kicker>Open Dev Society</Kicker>
                                <Heading id="ods-h" size="title" className="mt-[16px]">
                                    Born from a <Accent>simple frustration.</Accent>
                                </Heading>
                                <p className="ok-lead mt-[24px] max-w-[520px]">Why are powerful financial tools so expensive? OpenStock is our answer.</p>
                                <p className="ok-body mt-[16px] max-w-[520px]">
                                    We are a collective of developers, designers and financial enthusiasts working under the Open Dev Society banner. Our
                                    mission is to democratise software by building high-quality, open-source alternatives to proprietary platforms.
                                </p>
                                <div className="mt-[32px] lg:mt-auto lg:pt-[32px]">
                                    <Button href="https://github.com/Open-Dev-Society">Open Dev Society on GitHub</Button>
                                </div>
                            </div>
                        }
                        right={
                            <div className="relative grid h-full min-h-[280px] place-items-center lg:min-h-[340px]">
                                <div className="relative size-[180px] md:size-[220px]">
                                    <Image src="/assets/icons/odsLogo.svg" alt="Open Dev Society" fill priority className="object-contain" />
                                </div>
                            </div>
                        }
                    />
                </div>
            </RailSection>

            <SponsorClose>
                <Button href={REPO_URL}>See the code</Button>
            </SponsorClose>
        </>
    );
}
