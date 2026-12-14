'use client';

/* The auth forms' fields in the kit's product layer (rounded, emerald, on the dark mat): same props, messages and
   behaviour as components/forms/* (InputField, ChoiceChips, PasswordRequirements, CountrySelectField,
   SocialAuthButtons, FooterLink), restyled for the public site. Styles in ./auth.css. */

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Controller, type Control, type FieldError, type FieldValues, type Path, type RegisterOptions, type UseFormRegister } from 'react-hook-form';
import { toast } from 'sonner';
import countryList from 'react-select-country-list';
import { ArrowRight, Check, ChevronsUpDown, Github, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { fontVariables } from '@/components/site/fonts';
import { signInWithSocial } from '@/lib/actions/auth.actions';
import { PASSWORD_RULES } from '@/lib/constants';
import { toMessageKey } from '@/i18n/config';

/* ---------- text input ---------- */

export function Field<T extends FieldValues>({ name, label, placeholder, type = 'text', register, error, validation, autoComplete }: {
    name: Path<T>;
    label: string;
    placeholder?: string;
    type?: string;
    register: UseFormRegister<T>;
    error?: FieldError;
    validation?: RegisterOptions<T, Path<T>>;
    autoComplete?: string;
}) {
    const errId = `${name}-error`;
    return (
        <div className="flex flex-col gap-[6px]">
            <label htmlFor={name} className="ok-ui font-[450]">{label}</label>
            <input
                id={name}
                type={type}
                placeholder={placeholder}
                autoComplete={autoComplete}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errId : undefined}
                className="au-input"
                {...register(name, validation)}
            />
            {error?.message && <p id={errId} className="au-error">{error.message}</p>}
        </div>
    );
}

/* ---------- single choice: the product's segmented track ---------- */

export function Choice<T extends FieldValues>({ name, label, options, control, optionGroup }: {
    name: Path<T>;
    label: string;
    options: readonly { value: string; label: string }[];
    control: Control<T>;
    optionGroup: 'investmentGoals' | 'riskTolerance' | 'industries';
}) {
    const t = useTranslations('Options');
    return (
        <Controller
            name={name}
            control={control}
            render={({ field }) => (
                <div className="flex flex-col gap-[6px]">
                    <span id={`${name}-label`} className="ok-ui font-[450]">{label}</span>
                    <div role="radiogroup" aria-labelledby={`${name}-label`} className="ok-track flex-wrap self-start">
                        {options.map((option) => {
                            const selected = field.value === option.value;
                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    data-active={selected}
                                    onClick={() => field.onChange(option.value)}
                                    className="ok-tab au-tab !h-[36px]"
                                >
                                    {t(`${optionGroup}.${toMessageKey(option.value)}` as Parameters<typeof t>[0])}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        />
    );
}

/* ---------- password rules ---------- */

export function PasswordRules({ password }: { password: string }) {
    const t = useTranslations('Password');
    const empty = password.length === 0;
    return (
        <ul className="grid grid-cols-1 gap-x-[16px] gap-y-[6px] min-[400px]:grid-cols-2">
            {PASSWORD_RULES.map((rule) => {
                const passed = rule.test(password);
                const state = empty ? 'idle' : passed ? 'pass' : 'fail';
                return (
                    <li key={rule.key} className="au-rule" data-state={state}>
                        <span className="au-rule-mark" aria-hidden="true">
                            {state === 'pass' && <Check strokeWidth={3} className="size-[10px]" />}
                            {state === 'fail' && <X strokeWidth={3} className="size-[10px]" />}
                        </span>
                        <span>{t(`rules.${rule.key}`)}</span>
                    </li>
                );
            })}
        </ul>
    );
}

/* ---------- country: searchable list (same options, override and localized names as the real field) ---------- */

const COUNTRY_LABEL_OVERRIDES: Record<string, string> = { TW: 'Taiwan' };
const COUNTRY_OPTIONS = countryList().getData().map((c) => ({ ...c, label: COUNTRY_LABEL_OVERRIDES[c.value] ?? c.label }));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function CountryField({ name, label, control, error, required = false }: { name: string; label: string; control: Control<any>; error?: FieldError; required?: boolean }) {
    const t = useTranslations('CountrySelect');
    const locale = useLocale();
    const [open, setOpen] = useState(false);

    // English keeps the library's names; other locales get the browser's localized region names
    const options = useMemo(() => {
        if (locale === 'en') return COUNTRY_OPTIONS;
        const names = new Intl.DisplayNames([locale], { type: 'region', fallback: 'none' });
        return COUNTRY_OPTIONS
            .map((c) => ({ ...c, label: names.of(c.value) ?? c.label }))
            .sort((a, b) => a.label.localeCompare(b.label, locale));
    }, [locale]);

    return (
        <div className="flex flex-col gap-[6px]">
            <span id={`${name}-label`} className="ok-ui font-[450]">{label}</span>
            <Controller
                name={name}
                control={control}
                rules={{ required: required ? t('required', { field: label.toLowerCase() }) : false }}
                render={({ field }) => {
                    const current = options.find((c) => c.value === field.value);
                    return (
                        <Popover open={open} onOpenChange={setOpen}>
                            <PopoverTrigger asChild>
                                <button
                                    type="button"
                                    aria-expanded={open}
                                    aria-haspopup="listbox"
                                    aria-labelledby={`${name}-label`}
                                    className="au-input flex items-center justify-between gap-[8px] text-start"
                                >
                                    {current ? (
                                        <span className="flex min-w-0 items-center gap-[8px]">
                                            <span className="ok-pill !min-h-[20px] !px-[6px] font-[family-name:var(--font-mono)] !text-[10.5px]">{current.value}</span>
                                            <span className="truncate text-[var(--ink)]">{current.label}</span>
                                        </span>
                                    ) : (
                                        <span className="text-[var(--muted)]">{t('placeholder')}</span>
                                    )}
                                    <ChevronsUpDown aria-hidden className="size-[14px] shrink-0 text-[var(--muted)]" />
                                </button>
                            </PopoverTrigger>
                            {/* The popover portals out of the page wrapper, so it carries the kit's scope and fonts itself */}
                            <PopoverContent align="start" className={`os-site w-[var(--radix-popover-trigger-width)] min-w-[240px] rounded-[18px] border-0 bg-[var(--raised)] p-0 text-[var(--ink)] shadow-[0_0_0_7px_var(--tint-1),0_16px_40px_rgba(0,0,0,0.6)] ${fontVariables}`}>
                                <Command className="rounded-[18px] bg-transparent text-[var(--ink)] [&_[data-slot=command-input-wrapper]]:border-[var(--hairline)]">
                                    <CommandInput placeholder={t('searchPlaceholder')} className="au-cmd-input" />
                                    <CommandList className="max-h-[240px]">
                                        <CommandEmpty className="ok-meta px-[12px] py-[16px] text-center">{t('empty')}</CommandEmpty>
                                        <CommandGroup>
                                            {options.map((c) => (
                                                <CommandItem
                                                    key={c.value}
                                                    value={`${c.label} ${c.value}`}
                                                    onSelect={() => { field.onChange(c.value); setOpen(false); }}
                                                    className="min-h-[36px] gap-[6px] rounded-[7px] font-[family-name:var(--font-text)] text-[14px] text-[var(--ink)] data-[selected=true]:bg-[var(--tint-2)] data-[selected=true]:text-[var(--ink)]"
                                                >
                                                    <span className="w-[28px] shrink-0 font-[family-name:var(--font-mono)] text-[11px] text-[var(--muted)]">{c.value}</span>
                                                    <span className="truncate">{c.label}</span>
                                                    {c.value === field.value && <Check aria-hidden className="ms-auto size-[14px] shrink-0 text-[var(--accent)]" />}
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    );
                }}
            />
            {error?.message && <p className="au-error">{error.message}</p>}
            <p className="ok-meta !text-[12.5px]">{t('hint')}</p>
        </div>
    );
}

/* ---------- social sign-in (only providers that have keys; the auth layout decides) ---------- */

export type ProviderId = 'google' | 'github';
const Providers = createContext<ProviderId[]>([]);
export const SocialProviders = ({ enabled, children }: { enabled: ProviderId[]; children: ReactNode }) => (
    <Providers.Provider value={enabled}>{children}</Providers.Provider>
);

const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[18px]">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
);
const PROVIDERS = [
    { id: 'google', label: 'Google', icon: <GoogleIcon /> },
    { id: 'github', label: 'GitHub', icon: <Github aria-hidden className="size-[18px]" /> },
] as const;

export function SocialButtons() {
    const t = useTranslations('SocialAuth');
    const enabled = useContext(Providers);
    const [pending, setPending] = useState<string | null>(null);
    const providers = PROVIDERS.filter((p) => enabled.includes(p.id));

    const onClick = async (provider: ProviderId) => {
        setPending(provider);
        try {
            const result = await signInWithSocial(provider);
            if (result.success && result.url) {
                window.location.href = result.url;
                return;
            }
            toast.error(t('signInFailed'), { description: result.error });
        } catch {
            // Network failure or a stale action after a deploy
            toast.error(t('signInFailed'), { description: t('connectionError') });
        }
        setPending(null);
    };

    if (providers.length === 0) return null;

    return (
        <div className="mb-[20px] flex flex-col gap-[16px]">
            <div className={providers.length > 1 ? 'grid grid-cols-2 gap-[8px]' : 'grid'}>
                {providers.map(({ id, label, icon }) => (
                    <button key={id} type="button" disabled={pending !== null} onClick={() => onClick(id)} className="au-social">
                        {icon}
                        {pending === id ? t('redirecting') : label}
                    </button>
                ))}
            </div>
            <div className="ok-axis flex items-center gap-[12px]" role="separator">
                <span className="h-px flex-1 bg-[var(--hairline)]" />
                {t('or')}
                <span className="h-px flex-1 bg-[var(--hairline)]" />
            </div>
        </div>
    );
}

/* ---------- submit and the line under it ---------- */

export function Submit({ busy, idle, pending }: { busy: boolean; idle: string; pending: string }) {
    return (
        <button type="submit" disabled={busy} aria-busy={busy || undefined} className="au-submit">
            {busy ? <span className="au-spin" aria-hidden="true" /> : null}
            {busy ? pending : idle}
            {!busy && <ArrowRight aria-hidden strokeWidth={2} className="size-[16px] rtl:-scale-x-100" />}
        </button>
    );
}

export function FooterLink({ text, linkText, href }: { text: string; linkText: string; href: string }) {
    return (
        <p className="ok-meta text-center">
            {text}{' '}
            <Link href={href} className="au-link whitespace-nowrap">{linkText}</Link>
        </p>
    );
}
