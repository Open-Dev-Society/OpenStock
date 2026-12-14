import { Bebas_Neue, Doto, JetBrains_Mono, Rethink_Sans } from "next/font/google";

// The fusion design's four faces, as CSS variables on the SiteRoot wrapper (site.css reads them), so only public
// pages load them. No adjusted fallback face: the arrows (U+2192, U+2197) aren't in Google's subsets and fall through
// to the system font in site.css's stacks.
export const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", adjustFontFallback: false, variable: "--os-bebas" });
export const doto = Doto({ subsets: ["latin"], weight: ["700", "900"], adjustFontFallback: false, variable: "--os-doto" });
export const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: "400", adjustFontFallback: false, variable: "--os-jetbrains" });
export const rethink = Rethink_Sans({ subsets: ["latin"], adjustFontFallback: false, variable: "--os-rethink" });

export const fontVariables = [bebas, doto, jetbrains, rethink].map((f) => f.variable).join(" ");
