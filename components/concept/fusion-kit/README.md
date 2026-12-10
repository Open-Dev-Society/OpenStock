# Fusion kit

The OpenStock redesign's UI: capy.ai owns the page, context.dev owns everything inside a panel. Proven on
`/concept/landing/fusion` (`components/concept/landing-fusion`), which is built from it. Read that page before you
build one.

## The one rule

- **Square and black = the page.** Comic panels with 2px black rules and no radius, slanted gutters, halftone dots,
  Bebas Neue uppercase headings, mono ledes, buttons with a hard black shadow down-left.
- **Rounded and cobalt = the product.** Anything the app itself would show (a quote, a chart, an alert email, a search
  box) sits in a `ProductCard`: white card, soft radius, pale cobalt mat, no borders, Rethink Sans, Doto for figures.

Never put a black rule or a hard shadow on product UI, never round a page panel. One cobalt (`--accent`, #2563eb); no
other hues. Every market number is labelled illustrative. No emoji.

## Start a page

```tsx
import FusionRoot from "@/components/concept/fusion-kit/FusionRoot";
import Header from "@/components/concept/fusion-kit/Header";
import Footer from "@/components/concept/fusion-kit/Footer";
import RailSection from "@/components/concept/fusion-kit/RailSection";

export const metadata = { title: "…", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <FusionRoot>
      <Header />
      <RailSection line={false} streams className="ok-section">{/* the hero */}
        <div className="ok-wrap">…</div>
      </RailSection>
      <RailSection className="ok-section">
        <div className="ok-wrap">…</div>
      </RailSection>
      <Footer />
    </FusionRoot>
  );
}
```

`FusionRoot` loads the four fonts (next/font, as CSS variables on the wrapper), the tokens and `fusion.css`. Nothing in
the kit works outside it. It also resets the app's base styles (14px root, heading letter-spacing) inside the wrapper,
so Tailwind's spacing and rem sizes mean what they say.

## Rails

context.dev's page frame, under the comic panels: two 1px rails the page's full height, 43px outside the content
column (8px inside the viewport on phones), a hairline across every section boundary and an 8px node where it meets a
rail (lines #e5e7eb, nodes #d1d5dc, measured from context.dev). `FusionRoot` draws the rails; each top-level block is a
`RailSection`, which draws the hairline on its top edge. Keep every section a single `RailSection` straight inside
`FusionRoot` (no full-bleed one-offs between them) so the hairlines land on the boundaries. Panels sit above the rails;
section grounds below them; on black bands the rails stay a faint line. The hero's dot streams (`streams`) fill the
margins outside the rails from 1024px.

## Components

| Component | Props | What it is |
| --- | --- | --- |
| `FusionRoot` | `className?` | The `<main>` wrapper: fonts, tokens, stylesheet. |
| `RailSection` | `as?` (`section`/`div`/`header`/`footer`), `line?` (default `true`), `streams?`, section props | One top-level block: the hairline and nodes on its top edge, and for a hero the dot streams. |
| `DotStreams` | none | The diagonal dot streams on their own (RailSection's `streams` uses it). |
| `Header` | `homeHref?` (default `"/"`) | Black header: logo, GitHub, Sign in, Get started. |
| `Footer` | `sponsorBand?` (default `true`), `partnersHref?` | Black footer with every link the site footer has (App, Product, Community, Company, Support us, An Open Dev Society initiative) and the OPENSTOCK wordmark. With `sponsorBand` it shows the full `SponsorBand` (placement `"footer"`) above. |
| `SponsorBand` | `placement` (a `SponsorPlacement`), `variant?` (`"full"` default / `"company"`), `className?` | The sponsor band from `lib/sponsors.ts` `ACTIVE_SPONSORS` through `SponsorLink`. `full`: "Keep market data free for everyone", Become a sponsor, Talk with us (mailto), the Partner tier with its open slots and the Company tier with "Add yours", as the site's SponsorsBand. `company`: the Company tier alone (a page that shows partners elsewhere). Never hardcode sponsor URLs. |
| `Pair` | `left`, `right`, `split?` ([w, w] of 1199), `lean?` (`"fwd"`/`"back"`), `fill?`, `dark?` (`"left"`/`"right"`), `tone?` ({ side, corner }), `className?` | Two comic panels on a slanted 24px gutter; stacked on phones. |
| `Panel` | `fill?`, `className?`, div props | A square black-ruled panel. `fill` = grey ground. |
| `Heading` | `as?` (`h1`/`h2`/`h3`/`p`, default `h2`), `size?` (`h1`/`h2`/`close`/`title`), heading props | Bebas uppercase display type. |
| `Accent` | children | The cobalt words in a heading. |
| `Lede` | `className?`, p props | The mono lede under a heading. |
| `Button` | `variant?` (`dark`/`light`/`cobalt`), anchor props | Page button with the hard shadow; renders `<a>`. Internal links (`/sign-up`, `/love`, `/sponsor`…) are plain paths. |
| `ProductCard` | `className?` (mat), `cardClassName?` (card), div props | Product UI: white rounded card on the cobalt mat. |
| `DotFigure` | `className?`, p props | A Doto dot-matrix figure in cobalt ($0, 15%, 320). |
| `Sfx` | `className?` (position it), `style?`, children | A tilted Doto sound effect ("DING!") on a panel at the moment of action. |
| `Halftone` | `corner` (`"bl"`/`"tr"`) | Halftone dots fading from a panel corner; first child of a relative panel. |
| `CandleSvg`, `LineSvg`, `candles` (`charts.tsx`) | see the file | Illustrative candles and lines for product cards. |
| `LazyMount` | `className?`, `fallback?`, children | Mounts a heavy visual once it is near the screen. |
| `Wordmark` | see the file | The footer's WebGL OPENSTOCK wordmark (used by `Footer`). |

## Classes (fusion.css)

Layout `ok-wrap` (1124px content + side padding), `ok-section` (section spacing). Type `ok-h1`, `ok-h2`, `ok-h2-close`,
`ok-title`, `ok-lead`, `ok-body`, `ok-ui`, `ok-ui-title`, `ok-meta`, `ok-chip`, `ok-axis`, `ok-figure`, `ok-sfx`,
`ok-typing`. Product objects `po-mat`, `po-card`, `po-row`, `po-num`, `ok-pill`, `ok-track` + `ok-tab[data-active]`,
`ok-code` with `syn-*`. Grounds `ok-dotgrid`, `ok-dotgrid-white`, `ok-halftone-*`. FAQ `ok-faq` on `<details>` with
`ok-plus`. Motion `ok-feed`, `ok-xfade`, `ok-reveal`, `ok-pop`, `ok-cursor`, `ok-light`, all off under reduced motion.
Tokens are CSS variables on `.fusion`: `--bg`, `--ink`, `--body`, `--muted`, `--accent`, `--tint-1`…`--tint-6`,
`--dark`, `--font-display`, `--font-text`, `--font-mono`, `--font-data`, radii `--r-*`, easings `--ease-*`.

## Rules every page keeps

- noindex metadata on concept pages;
- sponsors only through `SponsorBand` / `SponsorLink` with data from `ACTIVE_SPONSORS`;
- GitHub stars and forks live from `lib/github.ts` `getRepoStats()`, never typed in;
- reduced motion respected (use the kit's motion classes, check `prefers-reduced-motion` in JS motion);
- no sideways scroll at 390px;
- no new npm dependencies.
