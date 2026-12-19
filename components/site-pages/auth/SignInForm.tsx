'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Button, TextLink } from '@/components/site/controls';
import { signInWithEmail } from '@/lib/actions/auth.actions';
import { withNext } from '@/lib/next-path';
import { EMAIL_PATTERN, Failure, Field, SocialButtons, Submit, type SocialProblem } from './fields';

/** `next`: where to go afterwards, checked on the server by safeNext. */
export default function SignInForm({ next, problem }: { next: string | null; problem?: SocialProblem }) {
    const t = useTranslations('SignIn');
    const tFields = useTranslations('AuthFields');
    const tPassword = useTranslations('Password');
    const tErrors = useTranslations('Errors');
    const router = useRouter();
    // No default values: they would wipe what a password manager filled in before the page was running
    const { register, handleSubmit, setError, formState } = useForm<SignInFormData>({ mode: 'onTouched' });
    const { errors } = formState;

    const onSubmit = async (data: SignInFormData) => {
        try {
            const result = await signInWithEmail(data);
            if (result.success) router.push(next ?? '/dashboard');
            else setError('root', { message: result.error ?? t('invalidCredentials') });
        } catch (e) {
            console.error(e);
            setError('root', { message: tErrors('tryAgain') });
        }
    };

    return (
        <div className="grid gap-4">
            <SocialButtons next={next} problem={problem} />
            {/* method: a submit before the page runs must never put a password in the address bar */}
            <form method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
                <Field
                    name="email"
                    label={tFields('email')}
                    placeholder="you@example.com"
                    type="email"
                    autoComplete="username"
                    register={register}
                    error={errors.email}
                    validation={{ required: tFields('emailRequired'), pattern: { value: EMAIL_PATTERN, message: tFields('emailInvalid') } }}
                />
                <Field
                    name="password"
                    label={t('passwordLabel')}
                    placeholder={t('passwordPlaceholder')}
                    type="password"
                    autoComplete="current-password"
                    register={register}
                    error={errors.password}
                    validation={{ required: tPassword('required'), minLength: { value: 8, message: tPassword('minLength') } }}
                />
                <p className="os-label justify-self-end">
                    <TextLink href="/forgot-password">{t('forgotPassword')}</TextLink>
                </p>
                <Failure title={t('failed')} reason={errors.root?.message} />
                <Submit state={formState} idle={t('submit')} pending={t('submitting')} />
            </form>
            {/* "Get started" lands here, so the way to a new account is a full button, not a footnote */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p className="text-base text-[var(--muted)]">{t('noAccount')}</p>
                <Button href={withNext('/sign-up', next)} variant="secondary" className="max-[419px]:w-full">{t('createAccount')}</Button>
            </div>
        </div>
    );
}
