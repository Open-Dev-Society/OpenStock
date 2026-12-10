// Plain <img>, as the source page draws them: small logos at fixed sizes, nothing for next/image to gain.
/* eslint-disable @next/next/no-img-element */
const G = "https://github.com/Open-Dev-Society/OpenStock";

/** The black page header: logo, GitHub, sign in and get started. `homeHref` is where the logo goes ("#top" on the landing). */
export default function Header({ homeHref = "/" }: { homeHref?: string }) {
  return (
    <header className="sticky top-0 z-50 h-16 border-b border-[var(--nav-rule)] bg-[var(--dark)]">
      <div className="ok-wrap flex h-full items-center justify-between gap-4">
        <a href={homeHref} className="flex min-h-11 items-center gap-2.5 text-white" aria-label="OpenStock home">
          <img src="/assets/images/logo.png" alt="OpenStock" width={150} height={36} className="h-7 w-auto max-w-[150px] sm:h-9 sm:max-w-[170px] object-contain object-left" fetchPriority="high" />
        </a>
        <nav aria-label="Main">
          <ul className="flex items-center gap-4 sm:gap-7">
            <li>
              <a
                href={G}
                className="flex min-h-11 items-center font-[family-name:var(--font-display)] text-[24px] leading-[24px] text-white transition-opacity duration-150 ease-out hover:opacity-70"
                aria-label="OpenStock on GitHub"
              >
                <span className="hidden sm:inline">GITHUB ↗</span>
                <svg className="sm:hidden" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href="/sign-in"
                className="flex min-h-11 items-center whitespace-nowrap font-[family-name:var(--font-display)] text-[24px] leading-[24px] text-white transition-opacity duration-150 ease-out hover:opacity-70"
              >
                SIGN IN →
              </a>
            </li>
            <li className="hidden sm:block">
              <a href="/sign-up" className="ok-btn ok-btn-light">
                Get started →
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
