import { Suspense } from "react";

import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

/**
 * Public layout is intentionally NOT marked `force-dynamic`: SEO pages
 * (home, product, category) opt into ISR via their own `revalidate` exports.
 *
 * The Suspense boundary lets child pages that call `useSearchParams()` (cart,
 * checkout, login, search, products, etc.) be prerendered without crashing —
 * Next bails the dynamic part to the client and renders the rest statically.
 */

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="min-h-[60vh]">
        <Suspense>{children}</Suspense>
      </main>
      <Footer />
    </>
  );
}
