'use client';

import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { MailIcon } from '@/components/site/icons';
import { requestPasswordResetEmail } from '@/lib/actions/auth.actions';
import { EMAIL_PATTERN, Failure, Field, Submit, SwitchLine } from './fields';

type ForgotPasswordFormData = { email: string };

export default function ForgotPasswordForm() {
    const t = useTranslations('ForgotPassword');
    const tFields = useTranslations('AuthFields');
    const tErrors = useTranslations('Errors');
    const { register, handleSubmit, setError, formState } = useForm<ForgotPasswordFormData>({ mode: 'onTouched' });
    const { errors, isSubmitSuccessful: sent } = formState;

    const onSubmit = async (data: ForgotPasswordFormData) => {
        try {
            const result = await requestPasswordResetEmail(data);
            if (!result.success) setError('root', { message: result.error ?? t('unableToStart') });
        } catch (e) {
            console.error(e);
            setError('root', { message: tErrors('tryAgain') });
        }
    };

    return (
        <div className="grid gap-4">
            <div role="status" className="empty:sr-only">
                {sent && (
                    <p className="flex items-start gap-3 border-s-2 border-[var(--accent)] bg-[var(--tint)] px-4 py-3 text-base">
                        <MailIcon className="mt-1 size-4 shrink-0 text-[var(--accent)]" />
                        {t('sent')}
                    </p>
                )}
            </div>
            {!sent && (
                <form method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
                    <Field
                        name="email"
                        label={tFields('email')}
                        placeholder="you@example.com"
                        type="email"
                        autoComplete="email"
                        register={register}
                        error={errors.email}
                        validation={{ required: tFields('emailRequired'), pattern: { value: EMAIL_PATTERN, message: tFields('emailInvalid') } }}
                    />
                    <Failure title={t('unavailable')} reason={errors.root?.message} />
                    <Submit state={formState} idle={t('submit')} pending={t('submitting')} />
                </form>
            )}
            <SwitchLine text={t('remembered')} link={t('signIn')} href="/sign-in" />
        </div>
    );
}
