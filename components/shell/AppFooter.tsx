'use client';

import Link from "next/link";
import { useTranslations } from "next-intl";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { cn } from "@/lib/utils";

export const RESOURCES = [
    { href: '/help', label: 'help' },
    { href: '/api-docs', label: 'apiDocs' },
    { href: '/about', label: 'about' },
    { href: '/terms', label: 'terms' },
] as const;

export const openSupport = () => window.dispatchEvent(new CustomEvent('open-donate-popup'));

// The site's links on one slim line: under the workspace on desktop, after the page's content on phones.
export default function AppFooter({ className }: { className?: string }) {
    const t = useTranslations('Sidebar');
    return (
        <footer className={cn('app-footer', className)}>
            {RESOURCES.map(({ href, label }) => <Link key={href} href={href}>{t(`resources.${label}`)}</Link>)}
            <button type="button" onClick={openSupport}>{t('support')}</button>
            <LanguageSwitcher compact />
        </footer>
    );
}
