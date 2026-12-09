import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  IBM_Plex_Sans_Arabic,
  Inter,
} from "next/font/google";
import type { ReactNode } from "react";
import { StoreProviders } from "@/components/providers/StoreProviders";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SIDR PARFUMS — Quiet Luxury Niche Fragrances | سِـدْر للعطور",
  description:
    "Small-batch niche extraits de parfum and rare Arabian resins crafted for Egypt & the Gulf. Built by North Code.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${cormorant.variable} ${inter.variable} ${ibmPlexArabic.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-canvas text-ink antialiased selection:bg-gold-soft selection:text-ink">
        <StoreProviders>{children}</StoreProviders>
      </body>
    </html>
  );
}
