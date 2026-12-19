# The public site's kit

The owner's OriginKit design, used by every public page (`app/(marketing)`, `app/(auth)`): near-black paper, warm ink, one
emerald, Inter and JetBrains Mono, two rails down the page with a "+" where lines cross, numbered section dividers,
two-tone headings. Blocks are square cells that share 1px lines; nothing floats and nothing has a shadow.

The source export is the design: when this file and the export disagree on looks, the export wins. Where we differ on purpose:
shorter gaps between sections, nothing sized by the window's height, sponsor buttons at every sponsor spot, no prices.

## A page

```tsx
// app/(marketing)/layout.tsx already gives SiteRoot, SiteHeader, SiteRails, <main> and SiteFooter.
import { PageHead } from "@/components/site/page-head";
import { SectionDivider, SectionHeading } from "@/components/site/frame";
import { Button } from "@/components/site/controls";
import { Reveal } from "@/components/site/reveal";
import { LINKS } from "@/components/site/links";

<PageHead title="Every US stock," accent="on one page." lead={<><b>Search 518 companies.</b> Open one to read its filings.</>}>
  <Button href={LINKS.getStarted}>Get started free</Button>
</PageHead>
<section className="os-section">
  <SectionDivider index={1} total={3} label="Sectors" />
  <div className="os-container">
    <div className="os-head"><SectionHeading accent="by sector">Browse</SectionHeading></div>
    <div className="os-rule-t grid min-[996px]:grid-cols-12">…cells: os-cell, os-rule-l…</div>
  </div>
</section>
```

Breakpoints: 640, 768 (gutter and cell grow), 996 (twelve columns). Start every page at 390.

## Parts

| File | What |
| --- | --- |
| `SiteRoot` | The wrapper: `.os-site .os-page`, the faces, the stylesheet, the rails. |
| `SiteHeader` | The sticky 64px navigation and the Your list bar. `stars` is the raw count. |
| `ReleaseRow` | The latest entry of `lib/changelog.ts`, 40px, above the header. It scrolls away; the header sticks, so `--nav-h` stays 64px. |
| `SiteFooter` | Links, every Partner and Company sponsor with the open slots, the printed listings. |
| `SiteRails` | Partners only, in the margins from 1400px. Put `data-wide` on a full-width band and they step aside for it. |
| `frame` | `Mark` (the "+"; place it with `-left-1.5 -top-[7px]` and so on), `SectionDivider` (`index`, `total`, `label`), `SectionHeading` (`accent` = its last words), `AsciiField`. |
| `page-head` | `PageHead`: every page after the landing opens with it (`title`, `accent`, `lead`, children = buttons). |
| `reveal` | `Reveal` (`kind`: rise, fade, from-*, wipe-*, draw-*; `delay`), `useInView`, `useReducedMotion`. Never wrap the first screen: use the CSS class `os-rise`. |
| `controls` | `Button` (`variant` primary or secondary, `size` small), `TextLink` (`tone`, `inline`), `Segmented`, `CopyButton`. |
| `icons` | 16px line icons, and GitHub, Discord, LinkedIn. |
| `links` | `LINKS`: where everything goes. Get started opens `/sign-in`. |
| `your-list` | `star-list` parses what the browser kept. `StarButton` (`symbol`, `name`, `row`), `useYourList`, `useCoverBar`. The visitor's stars, in this browser: names only, never prices. |
| `signed-in` | `useSignedIn()` picks "Dashboard" over "Get started" without a session call. Not for access control. |
| `sponsor-bits` | `SponsorTile`, `SponsorMark`, `OpenSlotTile`, `openSlots`, `sponsorsOf`. Tiles are `SponsorLink`s, so clicks count per `placement`. |
| `fonts` | `siteFonts`; `SITE_PORTAL`, the class for popovers and dialogs, which render outside SiteRoot. |

## Styles

- `tokens.css`: the palette, type scale, radii and easings as `--os-*` on `:root`. The logged-in app may use these too.
- `site.css`: the same under short names inside `.os-site` (`--paper`, `--surface`, `--ink`, `--accent`, `--line`,
  `--line-strong`, `--muted`, `--control`, `--tint`, `--cell`, `--container`, `--nav-h`), and the classes:
  - layout `os-container` `os-section` `os-head` `os-cell` `os-rule-t/b/l/r` `os-view` `os-row-hover`
  - type `os-h1`…`os-h4` `os-read` (24px, section intros only; first sentence in `<b>`) `os-desc` (the same at 16px, inside lists and cards) `os-label` `os-mono` `os-code` `os-accent` `os-muted`
  - controls `os-btn` `os-seg` `os-chip` `os-field` `os-input` `os-link`
  - motion `os-rise` `os-wipe-left/right` `os-reveal`
- The classes are unlayered, so they beat Tailwind utilities: mark an override important (`!px-0`).
- While a public page is open the root font size is 16px (the app's is 14px), so Tailwind's spacing matches the design.

## Rules

- No Finnhub or Yahoo figures on a public page: TradingView widgets, SEC facts or no price. `__tests__/public-seo.test.ts`
  checks the files it lists; add yours.
- Anything that opens gets its height from its content (`grid-template-rows: 0fr` to `1fr`), never a fixed pixel value.
- No arrow glyphs, no emoji. One primary button per screen. Every sponsor spot has a real sponsor button.
- Text in `--muted` or stronger only; anything dimmer fails AA. Motion must stop under `prefers-reduced-motion`.
- `legacy/` is the previous kit on the new palette, only so unported pages build. Port a page, drop its legacy imports;
  the folder goes with the last one. Don't use it in anything new.
