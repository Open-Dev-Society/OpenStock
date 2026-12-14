'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { signInWithEmail } from '@/lib/actions/auth.actions';
import { Field, SocialButtons, Submit } from '@/components/site-pages/auth/fields';

// Same fields, validation, messages, toasts and redirect as the previous app/(auth)/sign-in/page.tsx
export default function SignInForm() {
    const t = useTranslations('SignIn');
    const tFields = useTranslations('AuthFields');
    const tPassword = useTranslations('Password');
    const router = useRouter();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignInFormData>({
        defaultValues: { email: '', password: '' },
        mode: 'onBlur',
    });

    const onSubmit = async (data: SignInFormData) => {
        try {
            const result = await signInWithEmail(data);
            if (result.success) {
                router.push('/dashboard');
                return;
            }
            toast.error(t('failed'), {
                description: result.error ?? t('invalidCredentials'),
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
                <div className="flex flex-col gap-[8px]">
                    <Field
                        name="password"
                        label={t('passwordLabel')}
                        placeholder={t('passwordPlaceholder')}
                        type="password"
                        autoComplete="current-password"
                        register={register}
                        error={errors.password}
                        validation={{ required: tPassword('required'), minLength: 8 }}
                    />
                    <Link href="/forgot-password" className="au-link self-end text-[14px]">
                        {t('forgotPassword')}
                    </Link>
                </div>
                <div className="mt-[8px] flex flex-col gap-[16px]">
                    <Submit busy={isSubmitting} idle={t('submit')} pending={t('submitting')} />
                    {/* "Get started" lands here, so the way to a new account is a full button, not a footnote */}
                    <div className="flex flex-col gap-[8px]">
                        <p className="ok-meta text-center">{t('noAccount')}</p>
                        <Link href="/sign-up" className="ok-btn ok-btn-outline w-full !min-h-[44px] !text-[15px]">{t('createAccount')}</Link>
                    </div>
                </div>
            </form>
        </>
    );
}
