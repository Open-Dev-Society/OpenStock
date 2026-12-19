'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { flushSync } from 'react-dom';
import { useTranslations } from 'next-intl';
import { Eye, EyeOff } from 'lucide-react';

/**
 * A password <input> with an eye that shows and hides it. Takes an input's props (register() included) and its
 * className; the eye sits at the field's end, left in Arabic. Hidden at first, and again on every submit.
 */
export default function PasswordInput({ className = '', ...input }: Omit<ComponentProps<'input'>, 'type'>) {
    const t = useTranslations('Password');
    const [shown, setShown] = useState(false);
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const form = box.current?.querySelector('input')?.form;
        const hide = () => setShown(false);
        form?.addEventListener('submit', hide);
        return () => form?.removeEventListener('submit', hide);
    }, []);

    const toggle = () => {
        const field = box.current?.querySelector('input');
        const at = field && document.activeElement === field ? ([field.selectionStart, field.selectionEnd] as const) : null;
        flushSync(() => setShown(!shown));
        if (at) field?.setSelectionRange(...at); // changing the type moves the cursor
    };

    const Icon = shown ? EyeOff : Eye;
    return (
        <div ref={box} className="relative">
            <input
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                {...input}
                type={shown ? 'text' : 'password'}
                // Left to right in Arabic too: a shown password would otherwise read with its signs moved around
                className={`${className} !pr-[48px] rtl:!pl-[48px] rtl:!pr-[12px] rtl:text-right rtl:[direction:ltr] [&::-ms-reveal]:hidden`}
            />
            <button
                type="button"
                aria-label={t(shown ? 'hide' : 'show')}
                aria-pressed={shown}
                onMouseDown={(event) => event.preventDefault()} // keeps the focus, and the phone's keyboard, in the field
                onClick={toggle}
                className="absolute inset-y-0 end-0 grid w-[44px] cursor-pointer place-items-center rounded-[var(--os-radius-control)] text-[var(--os-muted)] transition-colors duration-[var(--os-dur-short)] hover:text-[var(--os-ink)] focus-visible:text-[var(--os-ink)] focus-visible:outline-2 focus-visible:!-outline-offset-4 focus-visible:outline-[var(--os-accent)] motion-reduce:transition-none"
            >
                <Icon aria-hidden className="size-[18px]" strokeWidth={1.75} />
            </button>
        </div>
    );
}
