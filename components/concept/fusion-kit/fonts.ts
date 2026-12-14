import { Geist_Mono, Mona_Sans, Newsreader } from "next/font/google";

// Open Dev Society's own faces (opendevsociety.org): Mona Sans is the machine (display, widened, and text), Newsreader
// italic the hand that signs a clause, Geist Mono every figure (tabular). As CSS variables on the page's wrapper.
export const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--fx-mona", display: "swap" });
export const sign = Newsreader({ subsets: ["latin"], style: "italic", axes: ["opsz"], variable: "--fx-sign", display: "swap" });
export const mono = Geist_Mono({ subsets: ["latin"], variable: "--fx-mono", display: "swap" });

/** @deprecated the display face is Mona Sans now; kept so `bebas.style.fontFamily` callers still build. */
export const bebas = mona;

export const fontVariables = [mona, sign, mono].map((f) => f.variable).join(" ");
