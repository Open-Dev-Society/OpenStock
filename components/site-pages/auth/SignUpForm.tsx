'use client';

// Two ruled cells side by side (the account, then the four preferences) and one row to finish.

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Mark } from '@/components/site/frame';
import { signUpWithEmail } from '@/lib/actions/auth.actions';
import { withNext } from '@/lib/next-path';
import { INVESTMENT_GOALS, passwordValidation, PREFERRED_INDUSTRIES, RISK_TOLERANCE_OPTIONS } from '@/lib/constants';
import type { Country } from './countries';
import { Choices, CountryField, EMAIL_PATTERN, Failure, Field, PasswordRules, SocialButtons, Submit, SwitchLine } from './fields';

export default function SignUpForm({ countries, next, children }: { countries: Country[]; next: string | null; children: ReactNode }) {
    const t = useTranslations('SignUp');
    const tFields = useTranslations('AuthFields');
    const tPrefs = useTranslations('PreferenceFields');
    const tPassword = useTranslations('Password');
    const tErrors = useTranslations('Errors');
    const router = useRouter();
    // The text fields have no default: it would wipe what the browser filled in before the page was running
    const { register, handleSubmit, setError, control, watch, formState } = useForm<SignUpFormData>({
        defaultValues: { country: 'IN', investmentGoals: 'Growth', riskTolerance: 'Medium', preferredIndustry: 'Technology' },
        mode: 'onTouched',
    });
    const { errors } = formState;

    const onSubmit = async (data: SignUpFormData) => {
        try {
            const result = await signUpWithEmail(data);
            if (result.success) router.push(next ?? '/dashboard');
            else setError('root', { message: result.error ?? t('couldNotCreate') });
        } catch (e) {
            console.error(e);
            setError('root', { message: tErrors('tryAgain') });
        }
    };

    return (
        <form method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="os-container os-rule-b">
            <Mark className="-bottom-[7px] -left-1.5" />
            <Mark className="-bottom-[7px] -right-1.5" />
            <div className="grid min-[996px]:grid-cols-2">
                <div className="os-rise os-cell grid content-start gap-4 !py-6 [--delay:140ms] min-[996px]:!py-8">
                    <h2 className="os-h4">{t('accountSection')}</h2>
                    <SocialButtons next={next} />
                    <Field
                        name="fullName"
                        label={t('fullNameLabel')}
                        placeholder={t('fullNamePlaceholder')}
                        autoComplete="name"
                        maxLength={80}
                        register={register}
                        error={errors.fullName}
                        validation={{ required: t('fullNameRequired'), validate: (name) => name.trim().length >= 2 || tErrors('nameLength') }}
                    />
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
                    <PasswordRules password={watch('password') ?? ''} />
                </div>

                <div className="os-rise os-cell grid content-start gap-6 border-[var(--line)] !py-8 [--delay:200ms] max-[995px]:border-t min-[996px]:border-s">
                    <div>
                        <h2 className="os-h4">{t('personalize')}</h2>
                        <p className="os-desc mt-1">{t('personalizeHint')}</p>
                    </div>
                    <CountryField name="country" label={tPrefs('country')} countries={countries} register={register} />
                    <Choices name="investmentGoals" label={tPrefs('investmentGoal')} options={INVESTMENT_GOALS} optionGroup="investmentGoals" control={control} />
                    <Choices name="riskTolerance" label={tPrefs('riskTolerance')} options={RISK_TOLERANCE_OPTIONS} optionGroup="riskTolerance" control={control} />
                    <Choices name="preferredIndustry" label={tPrefs('preferredIndustry')} options={PREFERRED_INDUSTRIES} optionGroup="industries" control={control} />
                </div>
            </div>

            <div className="os-cell os-rule-t flex flex-col gap-4 !py-6">
                <Failure title={t('failed')} reason={errors.root?.message} />
                <div className="flex flex-col gap-4 min-[640px]:flex-row min-[640px]:items-center min-[640px]:justify-between">
                    <Submit state={formState} idle={t('submit')} pending={t('submitting')} className="min-[640px]:min-w-60" />
                    <SwitchLine text={t('haveAccount')} link={t('signIn')} href={withNext('/sign-in', next)} />
                </div>
                {children}
            </div>
        </form>
    );
}
