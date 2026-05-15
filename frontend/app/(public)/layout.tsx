import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

// All public pages rely on live API data and client-side hooks (auth, cart,
// useSearchParams) — opt them out of static prerendering.
export const dynamic = "force-dynamic";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
    </>
  );
}
