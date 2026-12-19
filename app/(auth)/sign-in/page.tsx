import { getTranslations } from 'next-intl/server';
import { TextLink } from '@/components/site/controls';
import { Mark } from '@/components/site/frame';
import { LINKS } from '@/components/site/links';
import { AuthHead, bold, Initiative, leaveIfSignedIn } from '@/components/site-pages/auth/AuthFrame';
import SignInForm from '@/components/site-pages/auth/SignInForm';
import type { SocialProblem } from '@/components/site-pages/auth/fields';
import { nextTicker, safeNext } from '@/lib/next-path';
import { MAX_LISTS, MAX_LIST_SYMBOLS } from '@/lib/watchlist-lists';

// ?error= is the provider's or Better Auth's code, and anyone can type one: it picks a message, it's never shown.
function socialProblem(error: unknown): SocialProblem | undefined {
    if (!error) return undefined;
    if (error === 'access_denied') return 'cancelled';
    // Account linking is off (lib/better-auth/auth.ts), so a second way into the same email is refused
    if (error === 'account_not_linked') return 'emailTaken';
    return 'didNotWork';
}

// The form on the left of one ruled block; what needs an account and what doesn't on the right.
export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string | string[]; error?: string | string[] }> }) {
    const { next: wanted, error } = await searchParams;
    const next = safeNext(wanted);
    await leaveIfSignedIn(next);
    const ticker = nextTicker(next);
    const t = await getTranslations('SignIn');
    const tLayout = await getTranslations('AuthLayout');
    return (
        <>
            <AuthHead title={t('title')} lead={ticker ? t.rich('subtitleStock', { ...bold, symbol: `\u2066${ticker}\u2069` }) : t.rich('subtitle', bold)} />
            <section aria-label={t('submit')} className="os-section">
                <div className="os-container os-rule-b grid min-[996px]:grid-cols-12">
                    <Mark className="-bottom-[7px] -left-1.5" />
                    <Mark className="-bottom-[7px] -right-1.5" />
                    <div className="os-rise os-cell !py-6 [--delay:140ms] min-[996px]:col-span-7 min-[996px]:!py-8">
                        <div className="max-w-[440px]">
                            <SignInForm next={next} problem={socialProblem(error)} />
                        </div>
                    </div>

                    <div className="os-rise flex flex-col border-[var(--line)] [--delay:200ms] max-[995px]:border-t min-[996px]:col-span-5 min-[996px]:border-s">
                        <div className="os-cell os-rule-b flex flex-col items-start gap-2">
                            <h2 className="os-h4">{t('withAccount')}</h2>
                            <p className="os-desc">{t('withAccountText', { stocks: MAX_LIST_SYMBOLS, lists: MAX_LISTS })}</p>
                        </div>
                        <div className="os-cell os-rule-b flex flex-col items-start gap-2">
                            <h2 className="os-h4">{t('withoutAccount')}</h2>
                            <p className="os-desc">{t('withoutAccountText')}</p>
                            <p className="os-label">
                                <TextLink href={LINKS.stocks}>{t('browseStocks')}</TextLink>
                            </p>
                        </div>
                        <figure className="os-cell flex flex-1 flex-col justify-end gap-3">
                            <blockquote className="text-base text-pretty">{tLayout('testimonialQuote')}</blockquote>
                            <figcaption className="os-label text-[var(--muted)]">
                                <bdi>Ravi Pratap Singh (@ravixalgorithm)</bdi>
                                <br />
                                {/* isolated, or Arabic moves the @ to the other end */}
                                {tLayout('founderRole', { org: '\u2066@opendevsociety\u2069' })}
                            </figcaption>
                            <Initiative />
                        </figure>
                    </div>
                </div>
            </section>
        </>
    );
}
