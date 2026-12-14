'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { resetPasswordWithToken } from '@/lib/actions/auth.actions';
import { passwordValidation } from '@/lib/constants';
import { Field, FooterLink, PasswordRules, Submit } from '@/components/site-pages/auth/fields';

type ResetPasswordFormData = { newPassword: string; confirmPassword: string };

// Same token handling, validation, messages, toasts and redirect as the previous app/(auth)/reset-password form
export default function ResetPasswordForm() {
    const t = useTranslations('ResetPassword');
    const tPassword = useTranslations('Password');
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token') ?? '';
    const error = searchParams.get('error');

    const {
        register,
        watch,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordFormData>({
        defaultValues: { newPassword: '', confirmPassword: '' },
        mode: 'onBlur',
    });

    const newPassword = watch('newPassword');

    useEffect(() => {
        if (error === 'INVALID_TOKEN') {
            toast.error(t('invalidLink'));
        }
    }, [error, t]);

    const onSubmit = async (data: ResetPasswordFormData) => {
        if (!token) {
            toast.error(t('invalidLink'));
            return;
        }
        try {
            const result = await resetPasswordWithToken({ token, newPassword: data.newPassword });
            if (result.success) {
                toast.success(t('updated'));
                router.push('/sign-in');
                return;
            }
            toast.error(t('failed'), {
                description: result.error ?? t('unableToReset'),
            });
        } catch (error) {
            toast.error(t('failed'), {
                description: error instanceof Error ? error.message : t('unableToReset'),
            });
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-[20px]" noValidate>
            <div className="flex flex-col gap-[10px]">
                <Field
                    name="newPassword"
                    label={t('newPasswordLabel')}
                    placeholder={t('newPasswordPlaceholder')}
                    type="password"
                    autoComplete="new-password"
                    register={register}
                    error={errors.newPassword}
                    validation={passwordValidation({ required: tPassword('required'), minLength: tPassword('minLength'), pattern: tPassword('pattern') })}
                />
                <PasswordRules password={newPassword ?? ''} />
            </div>
            <Field
                name="confirmPassword"
                label={t('confirmPasswordLabel')}
                placeholder={t('confirmPasswordPlaceholder')}
                type="password"
                autoComplete="new-password"
                register={register}
                error={errors.confirmPassword}
                validation={{
                    required: t('confirmRequired'),
                    validate: (value: string) => value === newPassword || t('mismatch'),
                }}
            />
            <div className="mt-[8px] flex flex-col gap-[16px]">
                <Submit busy={isSubmitting} idle={t('submit')} pending={t('submitting')} />
                <FooterLink text={t('needFreshLink')} linkText={t('requestAnother')} href="/forgot-password" />
            </div>
        </form>
    );
}
