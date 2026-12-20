import { Inter, JetBrains_Mono } from "next/font/google";

// The design's two faces, self-hosted by next/font, on <body> for the whole product (app/layout.tsx). `subsets` only
// picks what is preloaded: the stylesheet has every subset, and the browser fetches latin-ext when a page has Polish.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
// Not preloaded: its labels are small, and until it arrives the system's own monospace holds the same widths. An
// adjusted Arial stand-in would not, and its Arabic letters would win over our Arabic face.
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], preload: false, adjustFontFallback: false });

export const siteFonts = `${inter.variable} ${jetbrains.variable}`;

/** What portalled content (a popover, a dialog) wears to keep the site's tokens and faces outside SiteRoot. */
export const SITE_PORTAL = `os-site ${siteFonts}`;
