'use client';

import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { toMessageKey } from "@/i18n/config";

type ChoiceChipsProps<T extends FieldValues> = {
    name: Path<T>;
    label: string;
    options: readonly { value: string; label: string }[];
    control: Control<T>;
    // Shows each option's label from Options.<group> (keyed by its value) instead of option.label
    optionGroup?: 'investmentGoals' | 'riskTolerance' | 'industries';
};

// Single-choice pills for short option lists: every choice is visible and one tap away.
export default function ChoiceChips<T extends FieldValues>({ name, label, options, control, optionGroup }: ChoiceChipsProps<T>) {
    const t = useTranslations('Options');
    const optionLabel = (option: { value: string; label: string }) =>
        optionGroup ? t(`${optionGroup}.${toMessageKey(option.value)}` as Parameters<typeof t>[0]) : option.label;

    return (
        <Controller
            name={name}
            control={control}
            render={({ field }) => (
                <div className="flex flex-col gap-2">
                    <span id={`${name}-label`} className="form-label">{label}</span>
                    <div role="radiogroup" aria-labelledby={`${name}-label`} className="flex flex-wrap gap-1.5">
                        {options.map((option) => {
                            const selected = field.value === option.value;
                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => field.onChange(option.value)}
                                    className={cn('chip', selected && 'is-active')}
                                >
                                    {optionLabel(option)}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        />
    );
}
