import { getTranslations } from 'next-intl/server';
import { Mark } from '@/components/site/frame';
import { MailIcon } from '@/components/site/icons';
import { Reveal } from '@/components/site/reveal';
import { AuthHead, bold, Initiative, leaveIfSignedIn } from '@/components/site-pages/auth/AuthFrame';
import ForgotPasswordForm from '@/components/site-pages/auth/ForgotPasswordForm';

// The one field on the left, the email it sends on the right (in the words of the real one), what follows underneath.
export default async function ForgotPasswordPage() {
    await leaveIfSignedIn();
    const t = await getTranslations('ForgotPassword');
    const email = await getTranslations('Emails.resetPassword');
    const steps = [
        { title: t('stepSend'), text: t('sent') },
        { title: t('stepOpen'), text: t('stepOpenText') },
        { title: t('stepSignIn'), text: t('stepSignInText') },
    ];
    return (
        <>
            <AuthHead title={t('title')} lead={t.rich('subtitle', bold)} />
            <section aria-label={t('submit')} className="os-section">
                <div className="os-container os-rule-b grid min-[996px]:grid-cols-12">
                    <div className="os-rise os-cell flex flex-col gap-4 !py-6 [--delay:140ms] min-[996px]:col-span-5 min-[996px]:!py-8">
                        <ForgotPasswordForm />
                        <Initiative />
                    </div>

                    <div className="os-view os-rise mx-px flex flex-col border-[var(--line)] [--delay:200ms] max-[995px]:border-t min-[996px]:col-span-7 min-[996px]:border-s">
                        <p className="os-label flex min-h-14 items-center gap-3 px-[var(--cell)] text-[var(--muted)]">
                            <MailIcon className="size-4 shrink-0 text-[var(--accent)]" />
                            <span>{t('emailSubject')} <span className="text-[var(--ink)]">{email('subject')}</span></span>
                        </p>
                        <div className="os-row flex flex-1 flex-col items-start justify-center gap-4 px-[var(--cell)] py-8">
                            <h2 className="os-h4">{email('heading')}</h2>
                            <p className="text-base">{email('greetingNoName')}</p>
                            <p className="max-w-[520px] text-base text-[var(--muted)]">{email('body')}</p>
                            <span aria-hidden="true" className="os-label inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-[var(--line-strong)] px-4">
                                {email('cta')}
                            </span>
                            <p className="text-base text-[var(--muted)]">{email('ignore')}</p>
                        </div>
                    </div>
                </div>

                <ol className="os-container os-rule-b grid min-[768px]:grid-cols-3">
                    <Mark className="-bottom-[7px] -left-1.5" />
                    <Mark className="-bottom-[7px] -right-1.5" />
                    {steps.map(({ title, text }, index) => (
                        <li key={title} className={`os-cell ${index === 0 ? '' : 'border-[var(--line)] max-[767px]:border-t min-[768px]:border-s'}`}>
                            <Reveal delay={index * 90} className="flex flex-col gap-2 py-2">
                                <span aria-hidden="true" className="os-mono text-[var(--accent)]">0{index + 1}</span>
                                <h3 className="os-h4">{title}</h3>
                                <p className="os-desc">{text}</p>
                            </Reveal>
                        </li>
                    ))}
                </ol>
            </section>
        </>
    );
}
