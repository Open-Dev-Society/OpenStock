# components/site: the public-site kit

The public pages of OpenStock (everything under `app/(marketing)`, and the auth pages once they move over) share one
design: the capy.ai × context.dev "fusion" in the site's dark theme. That means black page, square comic panels with 2px rules,
Bebas Neue headings, Doto dot-matrix numbers, a mono lede, and hairline rails down both sides of the content column.
Emerald (`--brand`) is the one accent. The logged-in app (`app/(root)`) does not use this kit and must not change.

**The one rule:** square, ruled panels are the *page*; the rounded emerald mat (`.po-mat` + `.po-card`) is the
*product*. Use the mat only to show OpenStock's own UI.

## What the layout already gives you

`app/(marketing)/layout.tsx` wraps every public page:

```tsx
<SiteRoot>                       // .os-site wrapper: fonts, tokens, site.css, the rails
  <SiteHeader stars={…} />       // UpdateBanner + sticky header (nav, GitHub stars, Sign in, Get started)
  <div className="relative">
    <SiteRails />                // Partner-tier cards in the side gutters, from 1680px
    <main>{children}</main>
  </div>
  <SiteFooter />                 // full SponsorBand (placement "footer"), link columns, wordmark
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
        <Button href="/sign-up" variant="accent">Get started free</Button>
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
- `PageTop` is the opener (kicker, h1, lede, buttons on the right). Pass `streams` for the dot fields in the margins.
- Keep each page's `metadata` (title, description, canonical, OG) and any JSON-LD it has today.

## Components

| Import | What it is |
| --- | --- |
| `SiteRoot` | The `.os-site` wrapper: font variables, `site.css`, the rails. The layout uses it; the auth layout should wrap in it too. |
| `SiteHeader`, `SiteFooter`, `SiteRails` | The frame above. `SiteRails` shows Partner-tier sponsors only, alternating left and right, sticky. |
| `PageTop` | Page opener: `kicker`, `live` (blinking square), `title`, `lede`, `streams`, children = buttons. |
| `RailSection` / `RailRow` | A section with the rail hairline on top (`line`, default on) and optional `streams`. `RailRow` is the bare hairline. |
| `Pair` | Two panels side by side, slanted seam from 1024px: `left`, `right`, `split=[a,b]`, `lean`, `fill`, `tone`. Stacks on phones. |
| `DotStreams` | The emerald/grey dot fields for hero margins (used by `RailSection streams`). Hidden ≥1680px where the gutters hold the Partners. |
| `SponsorBand` | Sponsors as equal tiles, one label per tier, "Become a sponsor" and "Talk with us". `tiers` (default Partner + Company), `placement`, `id`. |
| `sponsor-bits`: `SponsorTile`, `SponsorMark`, `BecomeLink`, `sponsorsOf`, `TIER_LABEL` | The sponsor pieces, all from `lib/sponsors.ts` and all linking through `/go/[slug]?p=<placement>`. |
| `primitives`: `Heading` (`size` h1/h2/title), `Accent`, `Kicker`, `Lede`, `Button` (`variant` accent/light/dark, adds its own arrow icon), `LinkArrow`, `Panel`, `Board` (`cols` 2/3/4), `Slant` (`cut`), `ProductCard`, `DotFigure`, `Sfx`, `Halftone`, `cx` | The building blocks. |
| `Wordmark`, `LazyMount`, `motion-gate` | The WebGL footer wordmark, mounted when near the viewport, with a static fallback. |

## Classes (site.css, all nested under `.os-site`)

- Layout: `ok-wrap`, `ok-section`.
- Type: `ok-h1`, `ok-h2`, `ok-title` (Bebas), `ok-accent`, `ok-lead` (mono), `ok-body`, `ok-ui`, `ok-ui-title`, `ok-meta`, `ok-chip`, `ok-axis`, `ok-num`, `ok-figure` (Doto).
- Panels: `ok-panel`, `ok-panel-fill`, `ok-board` (`data-cols`, `.fill` cells), `ok-slant` (`data-cut`), `ok-halftone`, `ok-dotgrid`, `ok-dotgrid-soft`.
- Buttons and links: `ok-btn` + `ok-btn-accent` / `-light` / `-dark`, `ok-link`.
- Product UI: `po-mat`, `po-card`, `po-row`, `ok-pill`, `ok-track` / `ok-tab`, `ok-code` with `syn-*`.
- Motion: `ok-feed`, `ok-cursor`, `ok-strike`, `ok-live`. All off under `prefers-reduced-motion`.
- Tokens on `.os-site`: `--bg` (#000), `--panel-fill`, `--raised`, `--line` (2px rule), `--hairline`, `--hairline-strong`, `--ink`, `--body`, `--muted`, `--accent` (= `--brand`), `--tint-1…6`, `--content` (1124px).

**Sizes are px, not rem.** The app keeps its 14px root font, so `rem` would shrink the kit. Use arbitrary px values
(`mt-[24px]`, `text-[15px]`).

## Rules

- Real facts only: features, prices, limits, stars and sponsor data come from the code (`lib/sponsors.ts`,
  `getRepoStats()`, `REGISTERED_USERS`). Never hard-code a star count or a sponsor name. Label any illustrative number.
- Sponsors only through `SponsorBand`, `SponsorTile`, `SponsorMark` or `SponsorLink`, with the right placement
  (`landing`, `footer`, `sponsor-page`, `love`, …), so every click is counted and the perk modal shows.
- Icons come from `lucide-react`; never a text glyph (→ ↗) as an icon. `Button` and `LinkArrow` handle arrows.
- No sideways scroll at 390px. Check 390, 1440 and 1920.
- No new dependencies. No global CSS: anything new goes in `site.css` inside the `.os-site` block.
- Public pages are indexable; don't add `noindex`.

## Follow-ups

- Add a `rails` placement to `SPONSOR_PLACEMENTS` in `lib/sponsors.ts` so gutter clicks can be told apart from the
  landing's own sponsor links (they use `landing` for now).
- The auth layout (`app/(auth)/layout.tsx`) should render inside `SiteRoot` to pick up the kit.
