import { Bebas_Neue, Doto, JetBrains_Mono, Rethink_Sans } from "next/font/google";

// The fusion system's four faces, as CSS variables put on the page's wrapper (fusion.css reads them). No adjusted
// fallback face: the arrows (U+2192, U+2197) aren't in Google's subsets, and the source draws them in the system font
// that follows in fusion.css's stacks, not in a resized Arial.
export const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", adjustFontFallback: false, variable: "--fx-bebas" });
export const doto = Doto({ subsets: ["latin"], weight: ["700", "900"], adjustFontFallback: false, variable: "--fx-doto" });
export const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: "400", adjustFontFallback: false, variable: "--fx-jetbrains" });
export const rethink = Rethink_Sans({ subsets: ["latin"], adjustFontFallback: false, variable: "--fx-rethink" });

export const fontVariables = [bebas, doto, jetbrains, rethink].map((f) => f.variable).join(" ");
