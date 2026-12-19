import { getLocale, getTranslations } from 'next-intl/server';
import { AuthHead, bold, Initiative } from '@/components/site-pages/auth/AuthFrame';
import { countriesFor } from '@/components/site-pages/auth/countries';
import SignUpForm from '@/components/site-pages/auth/SignUpForm';

export default async function SignUpPage() {
    const t = await getTranslations('SignUp');
    return (
        <>
            <AuthHead title={t('title')} lead={t.rich('subtitle', bold)} />
            <section aria-label={t('submit')} className="os-section">
                <SignUpForm countries={countriesFor(await getLocale())}>
                    <Initiative />
                </SignUpForm>
            </section>
        </>
    );
}
