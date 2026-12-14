'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { MailCheck } from 'lucide-react';
import { requestPasswordResetEmail } from '@/lib/actions/auth.actions';
import { Field, FooterLink, Submit } from '@/components/site-pages/auth/fields';

type ForgotPasswordFormData = { email: string };

// Same validation, messages and toasts as the previous app/(auth)/forgot-password/page.tsx; on success the form also
// gives way to the confirmation, so it stays on screen after the toast fades.
export default function ForgotPasswordForm() {
    const t = useTranslations('ForgotPassword');
    const tFields = useTranslations('AuthFields');
    const [sent, setSent] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ForgotPasswordFormData>({
        defaultValues: { email: '' },
        mode: 'onBlur',
    });

    const onSubmit = async (data: ForgotPasswordFormData) => {
        try {
            const result = await requestPasswordResetEmail(data);
            if (result.success) {
                toast.success(t('sent'));
                setSent(true);
                return;
            }
            toast.error(t('unavailable'), {
                description: result.error ?? t('unableToStart'),
            });
        } catch (error) {
            toast.error(t('unavailable'), {
                description: error instanceof Error ? error.message : t('unableToStart'),
            });
        }
    };

    if (sent) {
        return (
            <div className="flex flex-col items-center gap-[16px] text-center" role="status">
                <span className="flex size-[48px] items-center justify-center rounded-full bg-[var(--accent-ring)] text-[var(--accent)]">
                    <MailCheck aria-hidden strokeWidth={2} className="size-[22px]" />
                </span>
                <p className="ok-ui-title !text-[18px] !leading-[26px]">{t('sent')}</p>
                <FooterLink text={t('remembered')} linkText={t('signIn')} href="/sign-in" />
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-[20px]" noValidate>
            <Field
                name="email"
                label={tFields('email')}
                placeholder="opendevsociety@cc.cc"
                type="email"
                autoComplete="email"
                register={register}
                error={errors.email}
                validation={{
                    required: tFields('emailRequired'),
                    pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
                        message: tFields('emailInvalid'),
                    },
                }}
            />
            <div className="mt-[8px] flex flex-col gap-[16px]">
                <Submit busy={isSubmitting} idle={t('submit')} pending={t('submitting')} />
                <FooterLink text={t('remembered')} linkText={t('signIn')} href="/sign-in" />
            </div>
        </form>
    );
}
