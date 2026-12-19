import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';
import { NEXT_HEADER, safeNext, withNext } from '@/lib/next-path';
import { isPublicPath } from '@/lib/public-paths';

export async function middleware(request: NextRequest) {
    // Marketing, public ticker and comparison pages, robots.txt and sitemap.xml.
    // The signed-in app (/stocks, /dashboard, /watchlist, /profile) still requires a session cookie.
    if (isPublicPath(request.nextUrl.pathname)) return NextResponse.next();

    // The page to come back to after signing in, without a query it doesn't know
    const { pathname, search } = request.nextUrl;
    const next = safeNext(pathname + search) ?? safeNext(pathname);

    const sessionCookie = getSessionCookie(request);

    // Check cookie presence - prevents obviously unauthorized users
    if (!sessionCookie) {
        return NextResponse.redirect(new URL(withNext('/sign-in', next), request.url));
    }

    // The cookie may be out of date; the (root) layout checks it and sends those visitors to sign in
    const headers = new Headers(request.headers);
    headers.set(NEXT_HEADER, next ?? '');
    return NextResponse.next({ request: { headers } });
}

// Only the signed-in app. Running on every public page, prefetch and crawler hit was a paid invocation each,
// and app/(root)/layout.tsx checks the session anyway. A new private route needs adding here.
export const config = {
    matcher: ['/dashboard/:path*', '/watchlist/:path*', '/profile/:path*', '/stocks/:path*'],
};
