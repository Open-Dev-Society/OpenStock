import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import {Toaster} from "@/components/ui/sonner";
import OntoLaunchCard from "@/components/OntoLaunchCard";
import { siteFonts } from "@/components/site/fonts";
import "./globals.css";
import Script from "next/script";

// Inter has no Arabic letters. Only Arabic pages use this one (see globals.css),
// so it isn't preloaded on the rest.
const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: "OpenStock",
  description: "OpenStock is an open-source alternative to expensive market platforms. Track nine markets, keep watchlists, and explore detailed company insights — built openly, for everyone, forever free.",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark" suppressHydrationWarning>
            <body
                className={`${arabic.variable} ${siteFonts} font-sans antialiased`}
            >
                {children}
                <Toaster/>
                <OntoLaunchCard />
              {process.env.NODE_ENV === "development" && <Script src="/vibegarden/bubble.js" strategy="afterInteractive" />}
            </body>
        </html>
    );
}
