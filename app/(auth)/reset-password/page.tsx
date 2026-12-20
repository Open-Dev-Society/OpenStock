import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/site/controls';
import { AsciiField, Mark } from '@/components/site/frame';
import { AuthHead, bold, Initiative, leaveIfSignedIn } from '@/components/site-pages/auth/AuthFrame';
import ResetPasswordForm from '@/components/site-pages/auth/ResetPasswordForm';

// A field of characters down the side, the form and its live rules across the rest.
export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
    await leaveIfSignedIn();
    const t = await getTranslations('ResetPassword');
    // A link that has run out comes back as ?error=INVALID_TOKEN, without a token
    const { token } = await searchParams;
    return (
        <>
            <AuthHead title={t('title')} lead={t.rich('subtitle', bold)} />
            <section aria-label={t('submit')} className="os-section">
                <div className="os-container os-rule-b grid min-[996px]:grid-cols-12">
                    <Mark className="-bottom-[7px] -left-1.5" />
                    <Mark className="-bottom-[7px] -right-1.5" />
                    <div dir="ltr" className="relative hidden overflow-hidden min-[996px]:col-span-3 min-[996px]:block">
                        <AsciiField columns={36} rows={26} fade="right" className="absolute inset-0" />
                    </div>
                    <div className="os-rise min-w-0 border-[var(--line)] [--delay:140ms] min-[996px]:col-span-9 min-[996px]:border-s">
                        {typeof token === 'string' && token ? (
                            <ResetPasswordForm token={token} />
                        ) : (
                            <div className="os-cell flex flex-col items-start gap-4 !py-8">
                                <p role="alert" className="os-h4">{t('invalidLink')}</p>
                                <Button href="/forgot-password">{t('requestAnother')}</Button>
                            </div>
                        )}
                    </div>
                </div>
                <div className="os-container os-rule-b px-[var(--cell)] py-2">
                    <Initiative />
                </div>
            </section>
        </>
    );
}
