'use client';

/* What the account forms share: react-hook-form underneath, the kit's look on top. */

import { createContext, useContext, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { useController, type Control, type FieldError, type FieldValues, type FormState, type Path, type RegisterOptions, type UseFormRegister } from 'react-hook-form';
import PasswordInput from '@/components/forms/PasswordInput';
import { Button, TextLink } from '@/components/site/controls';
import { CheckIcon, GithubIcon } from '@/components/site/icons';
import { signInWithSocial } from '@/lib/actions/auth.actions';
import { PASSWORD_RULES } from '@/lib/constants';
import { toMessageKey } from '@/i18n/config';
import type { Country } from './countries';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const Bang = () => (
    <span aria-hidden="true" className="os-mono grid size-4 shrink-0 translate-y-0.5 place-items-center rounded-[var(--radius-pill)] bg-[var(--down)] text-[var(--paper)]">!</span>
);

export function Field<T extends FieldValues>({ name, label, placeholder, type = 'text', register, error, validation, autoComplete, maxLength }: {
    name: Path<T>;
    label: string;
    placeholder?: string;
    type?: string;
    register: UseFormRegister<T>;
    error?: FieldError;
    validation?: RegisterOptions<T, Path<T>>;
    autoComplete: string;
    maxLength?: number;
}) {
    const { onBlur, ...field } = register(name, validation);
    const errorId = `${name}-error`;
    const Input = type === 'password' ? PasswordInput : 'input';
    return (
        <div className="os-field content-start">
            <label htmlFor={name}>{label}</label>
            <Input
                id={name}
                type={type === 'password' ? undefined : type}
                placeholder={placeholder}
                autoComplete={autoComplete}
                maxLength={maxLength}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                className="os-input au-input"
                {...field}
                onBlur={(event) => {
                    if (!event.target.value && !error) return; // leaving a field empty isn't a mistake yet
                    // An error coming or going moves what's below it. If a press caused this blur, let it land first,
                    // or the button moves out from under the pointer and the click is lost.
                    if (document.querySelector('a:active, button:active')) window.addEventListener('pointerup', () => setTimeout(() => onBlur(event)), { once: true });
                    else onBlur(event);
                }}
            />
            {error?.message && <p id={errorId} className="os-label flex items-start gap-2"><Bang />{error.message}</p>}
        </div>
    );
}

export function CountryField<T extends FieldValues>({ name, label, countries, register }: { name: Path<T>; label: string; countries: Country[]; register: UseFormRegister<T> }) {
    const t = useTranslations('CountrySelect');
    return (
        <div className="os-field">
            <label htmlFor={name}>{label}</label>
            <select id={name} autoComplete="country" aria-describedby={`${name}-hint`} className="os-input au-input" {...register(name, { required: true })}>
                {countries.map(({ value, label: country }) => <option key={value} value={value}>{country}</option>)}
            </select>
            <p id={`${name}-hint`} className="os-label text-[var(--muted)]">{t('hint')}</p>
        </div>
    );
}

/** One choice from a short list, every option in view. */
export function Choices<T extends FieldValues>({ name, label, options, control, optionGroup }: {
    name: Path<T>;
    label: string;
    options: readonly { value: string }[];
    control: Control<T>;
    optionGroup: 'investmentGoals' | 'riskTolerance' | 'industries';
}) {
    const t = useTranslations('Options');
    const { field } = useController({ name, control });
    return (
        <fieldset className="min-w-0">
            <legend className="os-label mb-2 !font-medium">{label}</legend>
            <div className="flex flex-wrap gap-2">
                {options.map(({ value }) => (
                    <label key={value} className="relative cursor-pointer">
                        <input type="radio" name={name} value={value} checked={field.value === value} onChange={() => field.onChange(value)} className="peer sr-only" />
                        <span className="os-label inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-[var(--line-strong)] px-4 text-[var(--muted)] transition-[color,background-color,border-color] duration-[var(--dur-short)] hover:border-[var(--muted)] hover:text-[var(--ink)] peer-checked:border-[var(--accent)] peer-checked:bg-[var(--tint)] peer-checked:text-[var(--ink)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent)] motion-reduce:transition-none">
                            {t(`${optionGroup}.${toMessageKey(value)}` as Parameters<typeof t>[0])}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

/** The four password rules, each ticked as it is met. `className` lays out the list, `item` each rule. */
export function PasswordRules({ password, className = 'grid gap-x-4 gap-y-2 min-[480px]:grid-cols-2', item = '' }: { password: string; className?: string; item?: string }) {
    const t = useTranslations('Password');
    return (
        <ul className={className}>
            {PASSWORD_RULES.map(({ key, test }) => {
                const met = test(password);
                return (
                    <li key={key} className={`os-label flex items-start gap-2 ${met ? 'text-[var(--ink)]' : 'text-[var(--muted)]'} ${item}`}>
                        <span aria-hidden="true" className={`grid size-4 shrink-0 translate-y-0.5 place-items-center rounded-[var(--radius-pill)] ${met ? 'bg-[var(--accent)] text-[var(--paper)]' : 'border border-[var(--line-strong)]'}`}>
                            {met && <CheckIcon className="size-3" />}
                        </span>
                        <span>{t(`rules.${key}`)}<span className="sr-only">: {t(met ? 'met' : 'notMet')}</span></span>
                    </li>
                );
            })}
        </ul>
    );
}

/** Why the server said no, beside the button that asked. The region is always there, so screen readers hear it fill. */
export function Failure({ title, reason, children }: { title?: string; reason?: string; children?: ReactNode }) {
    return (
        <div role="alert" className="empty:sr-only">
            {reason && (
                <div className="flex items-start gap-3 border-s-2 border-[var(--down)] bg-[color-mix(in_srgb,var(--down)_12%,transparent)] px-4 py-3">
                    <Bang />
                    <div className="os-label">
                        {title && <p className="!font-medium">{title}</p>}
                        <p>{reason}</p>
                        {children}
                    </div>
                </div>
            )}
        </div>
    );
}

/** Stays busy after a success, while the next page loads; off until the page runs, so typing can't post itself. */
export function Submit<T extends FieldValues>({ state, idle, pending, className = '' }: { state: FormState<T>; idle: string; pending: string; className?: string }) {
    const busy = state.isSubmitting || state.isSubmitSuccessful;
    return (
        <Button type="submit" disabled={busy || !state.isReady} className={`${busy ? '' : 'disabled:!cursor-default disabled:!opacity-100'} ${className}`}>
            {busy ? pending : idle}
        </Button>
    );
}

export function SwitchLine({ text, link, href }: { text: string; link: string; href: string }) {
    return (
        <p className="text-base text-[var(--muted)]">
            {text} <TextLink href={href} inline>{link}</TextLink>
        </p>
    );
}

/* ---------- Google and GitHub, only where they have keys: the layout (a server component) knows ---------- */

export type ProviderId = 'google' | 'github';
const Providers = createContext<ProviderId[]>([]);
export const SocialProviders = ({ enabled, children }: { enabled: ProviderId[]; children: ReactNode }) => (
    <Providers.Provider value={enabled}>{children}</Providers.Provider>
);

// In Google's own colours: its sign-in branding rules don't allow a one-colour mark
const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
);
const PROVIDERS = [
    { id: 'google', label: 'Google', icon: <GoogleIcon /> },
    { id: 'github', label: 'GitHub', icon: <GithubIcon /> },
] as const;

/** Why Google or GitHub sent someone back: they said no, their email has an account here already, or anything else. */
export type SocialProblem = 'cancelled' | 'emailTaken' | 'didNotWork';

export function SocialButtons({ next, problem }: { next: string | null; problem?: SocialProblem }) {
    const t = useTranslations('SocialAuth');
    const enabled = useContext(Providers);
    const [pending, setPending] = useState<ProviderId | null>(null);
    const [failure, setFailure] = useState<string>();
    const [cameBack, setCameBack] = useState(problem);
    const providers = PROVIDERS.filter((p) => enabled.includes(p.id));
    if (providers.length === 0) return null;

    const go = async (provider: ProviderId) => {
        setPending(provider);
        setFailure(undefined);
        setCameBack(undefined);
        try {
            const result = await signInWithSocial(provider, next);
            if (result.success && result.url) {
                window.location.href = result.url;
                return;
            }
            setFailure(result.error ?? t('connectionError'));
        } catch {
            // Network failure or a stale action after a deploy
            setFailure(t('connectionError'));
        }
        setPending(null);
    };

    return (
        <div className="grid gap-4">
            <div className={`grid gap-2 ${providers.length > 1 ? 'grid-cols-2' : ''}`}>
                {providers.map(({ id, label, icon }) => (
                    <Button key={id} variant="secondary" disabled={pending !== null} onClick={() => go(id)}>
                        {icon}
                        {pending === id ? t('redirecting') : label}
                    </Button>
                ))}
            </div>
            <Failure title={cameBack ? undefined : t('signInFailed')} reason={cameBack ? t(cameBack) : failure} />
            <p className="os-label flex items-center gap-3 text-[var(--muted)]">
                <span aria-hidden="true" className="h-px flex-1 bg-[var(--line)]" />
                {t('or')}
                <span aria-hidden="true" className="h-px flex-1 bg-[var(--line)]" />
            </p>
        </div>
    );
}
