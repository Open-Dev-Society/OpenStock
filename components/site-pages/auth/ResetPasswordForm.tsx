'use client';

// Two password fields side by side and the four rules in a ruled strip that ticks as you type.

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { resetPasswordWithToken } from '@/lib/actions/auth.actions';
import { passwordValidation } from '@/lib/constants';
import { Failure, Field, PasswordRules, Submit, SwitchLine } from './fields';

type ResetPasswordFormData = { newPassword: string; confirmPassword: string };

export default function ResetPasswordForm({ token }: { token: string }) {
    const t = useTranslations('ResetPassword');
    const tPassword = useTranslations('Password');
    const tErrors = useTranslations('Errors');
    const router = useRouter();
    const { register, handleSubmit, setError, watch, formState } = useForm<ResetPasswordFormData>({ mode: 'onTouched' });
    const { errors } = formState;

    const onSubmit = async ({ newPassword }: ResetPasswordFormData) => {
        try {
            const result = await resetPasswordWithToken({ token, newPassword });
            if (result.success) {
                toast.success(t('updated'));
                router.push('/sign-in');
            } else setError('root', { message: result.error ?? t('unableToReset') });
        } catch (e) {
            console.error(e);
            setError('root', { message: tErrors('tryAgain') });
        }
    };

    return (
        <form method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
            <div className="os-cell grid gap-4 !pb-6 !pt-8 min-[640px]:grid-cols-2">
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
                <Field
                    name="confirmPassword"
                    label={t('confirmPasswordLabel')}
                    placeholder={t('confirmPasswordPlaceholder')}
                    type="password"
                    autoComplete="new-password"
                    register={register}
                    error={errors.confirmPassword}
                    validation={{ required: t('confirmRequired'), validate: (value, all) => value === all.newPassword || t('mismatch') }}
                />
            </div>
            <PasswordRules
                password={watch('newPassword') ?? ''}
                className="os-rule-t os-rule-b mx-px grid grid-cols-2 gap-px bg-[var(--line)] min-[996px]:grid-cols-4"
                item="bg-[var(--paper)] px-[var(--cell)] py-4"
            />
            <div className="os-cell flex flex-col gap-4 !py-6">
                <Failure title={t('failed')} reason={errors.root?.message} />
                <div className="flex flex-col gap-4 min-[640px]:flex-row min-[640px]:items-center min-[640px]:justify-between">
                    <Submit state={formState} idle={t('submit')} pending={t('submitting')} className="min-[640px]:min-w-60" />
                    <SwitchLine text={t('needFreshLink')} link={t('requestAnother')} href="/forgot-password" />
                </div>
            </div>
        </form>
    );
}
