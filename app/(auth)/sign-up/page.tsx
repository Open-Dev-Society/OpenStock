import { getLocale, getTranslations } from 'next-intl/server';
import { AuthHead, bold, Initiative, leaveIfSignedIn } from '@/components/site-pages/auth/AuthFrame';
import { countriesFor } from '@/components/site-pages/auth/countries';
import SignUpForm from '@/components/site-pages/auth/SignUpForm';
import { safeNext } from '@/lib/next-path';

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
    const next = safeNext((await searchParams).next);
    await leaveIfSignedIn(next);
    const t = await getTranslations('SignUp');
    return (
        <>
            <AuthHead title={t('title')} lead={t.rich('subtitle', bold)} />
            <section aria-label={t('submit')} className="os-section">
                <SignUpForm countries={countriesFor(await getLocale())} next={next}>
                    <Initiative />
                </SignUpForm>
            </section>
        </>
    );
}
