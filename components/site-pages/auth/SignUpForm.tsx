'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { signUpWithEmail } from '@/lib/actions/auth.actions';
import { INVESTMENT_GOALS, passwordValidation, PREFERRED_INDUSTRIES, RISK_TOLERANCE_OPTIONS } from '@/lib/constants';
import { Choice, CountryField, Field, FooterLink, PasswordRules, SocialButtons, Submit } from '@/components/site-pages/auth/fields';

// Every onboarding field, with the same defaults, validation, messages, toasts and redirect as the previous
// app/(auth)/sign-up/page.tsx
export default function SignUpForm() {
    const t = useTranslations('SignUp');
    const tFields = useTranslations('AuthFields');
    const tPrefs = useTranslations('PreferenceFields');
    const tPassword = useTranslations('Password');
    const router = useRouter();
    const {
        register,
        handleSubmit,
        control,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<SignUpFormData>({
        defaultValues: {
            fullName: '',
            email: '',
            password: '',
            country: 'IN',
            investmentGoals: 'Growth',
            riskTolerance: 'Medium',
            preferredIndustry: 'Technology',
        },
        mode: 'onBlur',
    });

    const passwordValue = watch('password');

    const onSubmit = async (data: SignUpFormData) => {
        try {
            const result = await signUpWithEmail(data);
            if (result.success) {
                router.push('/dashboard');
                return;
            }
            toast.error(t('failed'), {
                description: result.error ?? t('couldNotCreate'),
            });
        } catch (e) {
            console.error(e);
            toast.error(t('failed'), {
                description: e instanceof Error ? e.message : t('failedGeneric'),
            });
        }
    };

    return (
        <>
            <SocialButtons />
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-[28px]" noValidate>
                <section className="flex flex-col gap-[16px]" aria-label={t('accountSection')}>
                    <Field
                        name="fullName"
                        label={t('fullNameLabel')}
                        placeholder={t('fullNamePlaceholder')}
                        autoComplete="name"
                        register={register}
                        error={errors.fullName}
                        validation={{ required: t('fullNameRequired'), minLength: 2 }}
                    />
                    <Field
                        name="email"
                        label={tFields('email')}
                        placeholder="you@example.com"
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
                    <div className="flex flex-col gap-[10px]">
                        <Field
                            name="password"
                            label={t('passwordLabel')}
                            placeholder={t('passwordPlaceholder')}
                            type="password"
                            autoComplete="new-password"
                            register={register}
                            error={errors.password}
                            validation={passwordValidation({ required: tPassword('required'), minLength: tPassword('minLength'), pattern: tPassword('pattern') })}
                        />
                        <PasswordRules password={passwordValue ?? ''} />
                    </div>
                </section>

                <section className="flex flex-col gap-[20px] border-t border-[var(--hairline)] pt-[24px]" aria-labelledby="personalize">
                    <div>
                        <p id="personalize" className="ok-chip !text-[var(--accent)]">{t('personalize')}</p>
                        <p className="ok-meta mt-[4px] !text-[13px]">{t('personalizeHint')}</p>
                    </div>
                    <CountryField name="country" label={tPrefs('country')} control={control} error={errors.country} required />
                    <Choice name="investmentGoals" label={tPrefs('investmentGoal')} options={INVESTMENT_GOALS} optionGroup="investmentGoals" control={control} />
                    <Choice name="riskTolerance" label={tPrefs('riskTolerance')} options={RISK_TOLERANCE_OPTIONS} optionGroup="riskTolerance" control={control} />
                    <Choice name="preferredIndustry" label={tPrefs('preferredIndustry')} options={PREFERRED_INDUSTRIES} optionGroup="industries" control={control} />
                </section>

                <div className="flex flex-col gap-[16px]">
                    <Submit busy={isSubmitting} idle={t('submit')} pending={t('submitting')} />
                    <FooterLink text={t('haveAccount')} linkText={t('signIn')} href="/sign-in" />
                </div>
            </form>
        </>
    );
}
