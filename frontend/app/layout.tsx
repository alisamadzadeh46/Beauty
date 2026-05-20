import type { Metadata } from "next";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import { Providers } from "@/lib/providers";

// `next/font` downloads + self-hosts the font files at build time, then inlines
// them as <link rel="preload"> + <style> in the HTML. Result: zero runtime
// dependency on Google's CDN, perfect CLS, fast LCP, and works fully offline.
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

/**
 * Default metadata — overridden per page via `generateMetadata()`.
 * We deliberately DO NOT export `dynamic = "force-dynamic"` here: SEO pages
 * (storefront, product, category) want ISR. Auth-gated routes opt out
 * individually (see `app/account/layout.tsx`, `app/admin/layout.tsx`).
 */
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost"),
  title: {
    default: "Beauty — Premium Cosmetics & Skincare",
    template: "%s · Beauty",
  },
  description:
    "A curated shop of beauty, skincare and cosmetics — 1,500+ brands, 27,000+ products. " +
    "Authentic, dermatologist-vetted, with fast delivery and cash-on-delivery.",
  applicationName: "Beauty",
  authors: [{ name: "Beauty" }],
  keywords: [
    "beauty", "cosmetics", "skincare", "makeup", "fragrance",
    "hair care", "online shop", "authentic", "cruelty-free",
  ],
  openGraph: {
    type: "website",
    siteName: "Beauty",
    locale: "en_US",
    title: "Beauty — Premium Cosmetics & Skincare",
    description: "A curated shop of beauty, skincare and cosmetics.",
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${jetbrains.variable}`}
    >
      <head>
        {/* Same-origin fetches dominate page load — give the browser a head
            start by warming the connection before any <img> or fetch fires. */}
        <link rel="dns-prefetch" href="/" />
        <meta name="theme-color" content="#df1f48" />
      </head>
      <body className="min-h-screen bg-white text-ink-900 antialiased">
        {/* Keyboard-first navigation: lets users jump past the header on Tab. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
