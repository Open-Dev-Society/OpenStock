// Exact paths the marketing site already served, plus the public SEO sections.
// Prefix checks are whole segments: `/s` must not unlock `/stocks` or `/sponsor`.
export const PUBLIC_EXACT_PATHS = [
    '/',
    '/about',
    '/help',
    '/terms',
    '/api-docs',
    '/sponsor',
    '/love',
    '/changelog',
    '/s',
    '/compare',
    // Terminal design concept: public so it can be tried without an account
    '/concept',
    '/concept/landing',
] as const;

const EXACT = new Set<string>(PUBLIC_EXACT_PATHS);

export function isPublicPath(pathname: string): boolean {
    if (EXACT.has(pathname)) return true;
    if (pathname === '/robots.txt' || pathname === '/sitemap.xml') return true;
    if (pathname.startsWith('/s/')) return true;
    if (pathname.startsWith('/compare/')) return true;
    // Sponsor redirects (/go/<slug>): anyone who clicks a sponsor, signed in or not, reaches the sponsor
    if (pathname.startsWith('/go/')) return true;
    // Design concepts: /concept/landing/<name> and anything else under /concept
    if (pathname.startsWith('/concept/')) return true;
    return false;
}
