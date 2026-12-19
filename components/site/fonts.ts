import { Inter, JetBrains_Mono } from "next/font/google";

// The design's two faces, self-hosted by next/font. Put `siteFonts` on an element and use var(--font-inter) and
// var(--font-jetbrains) inside it; SiteRoot does that for the public site.
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin", "latin-ext"] });

export const siteFonts = `${inter.variable} ${jetbrains.variable}`;

/** What portalled content (a popover, a dialog) wears to keep the site's tokens and faces outside SiteRoot. */
export const SITE_PORTAL = `os-site ${siteFonts}`;
