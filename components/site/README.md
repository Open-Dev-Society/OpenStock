# components/site: the public-site kit

The public pages of OpenStock (everything under `app/(marketing)`, and the auth pages) share one design, in the
site's dark theme: a pure black page, the site's own type (Plus Jakarta Sans; IBM Plex Mono only for prices and code),
sentence-case headings, cards with a hairline and the site's radius, standard buttons, and context.dev-style hairline
rails down both sides of the content column. Emerald (`--brand`) is the one accent. The logged-in app (`app/(root)`)
does not use this kit and must not change.

The comic (capy) look is retired: no condensed uppercase display type, no scribble strike, no slanted panels, no
offset "stamp" shadows, no halftone or dot fields, no dot-matrix numerals, no mono body text.

**The one rule:** hairline cards are the *page*; the rounded emerald mat (`.po-mat` + `.po-card`) is the *product*.
Use the mat only to show OpenStock's own UI.

## What the layout already gives you

`app/(marketing)/layout.tsx` wraps every public page:

```tsx
<SiteRoot>                       // .os-site wrapper: fonts, tokens, site.css, the rails
  <SiteHeader stars={…} />       // UpdateBanner + sticky header (nav, GitHub stars, Sign in, Sponsor, Get started)
  <div className="relative">
    <SiteRails />                // Partner-tier cards in the side gutters, from 1680px
    <main>{children}</main>
  </div>
  <SiteFooter />                 // full SponsorBand (placement "footer"), link columns, socials
</SiteRoot>
```

So a page renders only its sections. Do not add another header, footer, sponsor band or rails.

## Start a page

```tsx
import PageTop from "@/components/site/PageTop";
import RailSection from "@/components/site/RailSection";
import { Board, Button, Heading, Accent, Lede } from "@/components/site/primitives";

export default function Page() {
  return (
    <>
      <PageTop kicker="About" title={<>Open by <Accent>default.</Accent></>} lede="…">
        <Button href="/sign-in" variant="accent">Get started free</Button>
      </PageTop>
      <RailSection id="story" className="ok-section">
        <div className="ok-wrap">…</div>
      </RailSection>
    </>
  );
}
```

- One `RailSection` per top-level block, straight inside the page, so the rail hairline and its nodes land on the
  section boundaries. Put `ok-section` on it for the standard vertical rhythm, and `ok-wrap` inside it for the column.
- `PageTop` is the opener (kicker, h1, lede, buttons on the right).
- Keep each page's `metadata` (title, description, canonical, OG) and any JSON-LD it has today.

## Components

| Import | What it is |
| --- | --- |
| `SiteRoot` | The `.os-site` wrapper: tokens, `site.css`, the rails. The fonts come from the root layout. The layout uses it; the auth layout wraps in it too. |
| `SiteHeader`, `SiteFooter`, `SiteRails` | The frame above. `SiteRails` shows Partner-tier sponsors only, alternating left and right, sticky, with a "Become a Partner" button and the open slots counted from the data. |
| `PageTop` | Page opener: `kicker`, `live` (emerald status dot), `title`, `lede`, children = buttons. |
| `RailSection` / `RailRow` | A section with the rail hairline on top (`line`, default on). `RailRow` is the bare hairline. |
| `Pair` | Two cards side by side from 1024px: `left`, `right`, `split=[a,b]` (width ratio), `fill`. Stacks on phones. |
| `SponsorBand` | Sponsors as equal tiles, one label per tier, then a filled "Become a sponsor" and an outline "Talk with us". `tiers` (default Partner + Company), `placement`, `id`. |
| `sponsor-bits`: `SponsorTile`, `SponsorMark`, `sponsorsOf`, `TIER_LABEL` | The sponsor pieces, all from `lib/sponsors.ts` and all linking through `/go/[slug]?p=<placement>`. |
| `primitives`: `Heading` (`size` h1/h2/title), `Accent`, `Kicker`, `Lede`, `Button`, `LinkArrow`, `Panel`, `Board` (`cols` 2/3/4), `ProductCard`, `DotFigure` (a big tabular figure), `cx` | The building blocks. `Button`: `variant` "accent" (filled emerald, the call to action) or "outline" (quiet; "light" and "dark" are old names for it), `size="sm"`, `icon` (a lucide icon before the label), `arrow` (default on). |
| Retired, to remove from pages: `Slant` (now a plain card, use `Panel`), `Sfx`, `Halftone` (render nothing), the `streams`, `lean`, `tone` and `cut` props (ignored) | Kept only so old call sites compile. |

## Classes (site.css, all nested under `.os-site`)

- Layout: `ok-wrap`, `ok-section`.
- Type: `ok-h1`, `ok-h2`, `ok-title`, `ok-accent`, `ok-lead`, `ok-body`, `ok-ui`, `ok-ui-title`, `ok-meta`, `ok-chip` (small label), `ok-axis`, `ok-num` (tabular), `ok-figure` (big figure). All in the site face, sentence case.
- Cards: `ok-panel`, `ok-panel-fill`, `ok-board` (`data-cols`, `.fill` cells). `ok-dotgrid` is now a plain filled surface; `ok-halftone`, `ok-sfx` and `ok-slant` are retired.
- Buttons and links: `ok-btn` + `ok-btn-accent` / `ok-btn-outline` (`data-size="sm"`), `ok-link`.
- Product UI: `po-mat`, `po-card`, `po-row`, `ok-pill`, `ok-track` / `ok-tab`, `ok-code` with `syn-*`.
- Motion: `ok-feed`, `ok-cursor`, off under `prefers-reduced-motion`. `ok-live` is a static emerald dot.
- Tokens on `.os-site`: `--bg` (#000), `--panel-fill`, `--raised`, `--hairline`, `--hairline-strong` (card borders; `--line` is an old name for it), `--ink`, `--body`, `--muted`, `--accent` (= `--brand`), `--tint-1…6`, `--r-card` (14px), `--r-btn` (10px), `--content` (1124px).

**Sizes are px, not rem.** The app keeps its 14px root font, so `rem` would shrink the kit. Use arbitrary px values
(`mt-[24px]`, `text-[15px]`).

## Rules

- Real facts only: features, prices, limits, stars and sponsor data come from the code (`lib/sponsors.ts`,
  `getRepoStats()`, `REGISTERED_USERS`). Never hard-code a star count or a sponsor name. Label any illustrative number.
- Sponsors only through `SponsorBand`, `SponsorTile`, `SponsorMark` or `SponsorLink`, with the right placement
  (`landing`, `footer`, `sponsor-page`, `love`, …), so every click is counted and the perk modal shows.
- Icons come from `lucide-react`; never a text glyph (→ ↗) as an icon. `Button` and `LinkArrow` handle arrows.
- Sponsor calls to action are buttons (`Button`), never bare text links.
- No inline display fonts or uppercase: no `font-[family-name:var(--font-display)] uppercase`, no `--font-data`.
- No sideways scroll at 390px. Check 390, 1440 and 1920.
- No new dependencies. No global CSS: anything new goes in `site.css` inside the `.os-site` block.
- Public pages are indexable; don't add `noindex`.

## Follow-ups

- Add a `rails` placement to `SPONSOR_PLACEMENTS` in `lib/sponsors.ts` so gutter clicks can be told apart from the
  landing's own sponsor links (they use `landing` for now).
