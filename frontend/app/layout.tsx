import type { Metadata } from "next";
import "./globals.css";

import { Providers } from "@/lib/providers";

// This is a live, auth-gated, data-driven storefront — disable static
// prerendering so every request renders on demand.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Beauty — Premium Cosmetics & Skincare", template: "%s · Beauty" },
  description: "A curated shop of beauty, skincare and cosmetics.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-ink-900 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
