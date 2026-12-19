import countryList from 'react-select-country-list';

export type Country = { value: string; label: string };

const OVERRIDES: Record<string, string> = { TW: 'Taiwan' };

/** The sign-up country list. Built on the server, so the browser gets one answer for every locale's names and order. */
export function countriesFor(locale: string): Country[] {
    const english = countryList().getData().map(({ value, label }) => ({ value, label: OVERRIDES[value] ?? label }));
    if (locale === 'en') return english;
    const names = new Intl.DisplayNames([locale], { type: 'region', fallback: 'none' });
    return english
        .map(({ value, label }) => ({ value, label: names.of(value) ?? label }))
        .sort((a, b) => a.label.localeCompare(b.label, locale));
}
