"use client";

import { Heart, Menu, Phone, Search, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/lib/auth";
import { fetchCart, suggestProducts } from "@/lib/queries";

const NAV = [
  { href: "/products",                label: "Shop all" },
  { href: "/products?category=skincare", label: "Skincare" },
  { href: "/products?category=makeup",   label: "Makeup" },
  { href: "/products?category=hair-care",label: "Hair" },
  { href: "/products?category=fragrance",label: "Fragrance" },
  { href: "/brands",                   label: "Brands" },
  { href: "/products?on_sale=true",    label: "Sale", accent: true },
];

export function Header() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  const [q, setQ] = useState("");
  const [suggestions, setSuggestions] = useState<{ name: string; slug: string }[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  // NOTE: we deliberately don't read `useSearchParams()` here — that would
  // force a CSR bailout for every page using the layout and break the
  // production build's static prerender pass. The /search page reads `q` from
  // the URL itself; the header input just starts empty on each load.

  useEffect(() => {
    // The cart badge is non-critical for the first paint — schedule the fetch
    // to fire when the browser is otherwise idle, so it doesn't compete with
    // hydration for main-thread time. Falls back to setTimeout(0) for Safari
    // which lacks `requestIdleCallback`.
    const ric =
      (typeof window !== "undefined" && (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback) ||
      ((cb: () => void) => setTimeout(cb, 0));
    const id = ric(() => {
      fetchCart().then((c) => setCount(c.total_items)).catch(() => {});
    });
    return () => {
      const cic = (typeof window !== "undefined" && (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback) || clearTimeout;
      cic(id as number);
    };
  }, [user]);

  useEffect(() => {
    if (!q) { setSuggestions([]); return; }
    const t = setTimeout(() => {
      suggestProducts(q).then((r) => setSuggestions(r.suggestions)).catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(q)}`);
    setSuggestions([]);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/95 backdrop-blur">
      {/* Top promo strip */}
      <div className="border-b border-ink-100 bg-brand-50 text-brand-800">
        <div className="container-page flex items-center justify-between py-1.5 text-xs">
          <span className="font-medium">✨ Free shipping on orders over $50</span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <Phone className="h-3 w-3" /> 24/7 support
          </span>
        </div>
      </div>

      {/* Main row */}
      <div className="container-page flex items-center gap-4 py-3.5">
        <button
          className="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg hover:bg-ink-50 lg:hidden"
          onClick={() => setMobileOpen((s) => !s)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>

        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 font-display text-base font-bold text-white shadow-soft">
            B
          </span>
          <span className="hidden font-display text-2xl font-semibold tracking-tight text-ink-900 sm:inline">
            beauty
          </span>
        </Link>

        <form onSubmit={submit} className="relative ml-2 hidden w-full max-w-xl lg:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 1500+ brands and 27,000+ products…"
            className="input pl-10"
          />
          {suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-full z-20 mt-2 max-h-80 overflow-auto rounded-xl border border-ink-100 bg-white py-1 shadow-pop">
              {suggestions.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/products/${s.slug}`}
                    className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-ink-50"
                    onClick={() => setSuggestions([])}
                  >
                    <Search className="h-3.5 w-3.5 text-ink-400" />
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </form>

        <div className="ml-auto flex items-center gap-1">
          {/* Icon controls — sized to a 48×48 touch target on mobile to clear
              Lighthouse's "Tap targets are not sized appropriately" audit. */}
          <Link
            href={user ? "/account/wishlist" : "/login"}
            className="btn-ghost min-h-[44px] min-w-[44px] px-2.5 py-2 sm:px-3"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" aria-hidden />
            <span className="hidden text-sm sm:inline">Wishlist</span>
          </Link>
          <Link
            href="/cart"
            className="btn-ghost relative min-h-[44px] min-w-[44px] px-2.5 py-2 sm:px-3"
            aria-label="Cart"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden />
            <span className="hidden text-sm sm:inline">Cart</span>
            {count > 0 && (
              <span className="absolute -right-0.5 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-semibold text-white">
                {count}
              </span>
            )}
          </Link>
          <Link
            href={user ? "/account" : "/login"}
            className={
              (user ? "btn-outline" : "btn-primary") +
              " min-h-[44px] min-w-[44px] px-3 py-2"
            }
            aria-label={user ? "Account" : "Sign in"}
          >
            <User className="h-4 w-4" aria-hidden />
            <span className="hidden text-sm sm:inline">{user ? "Account" : "Sign in"}</span>
          </Link>
        </div>
      </div>

      {/* Nav row (desktop) */}
      <nav className="hidden border-t border-ink-100 lg:block">
        <div className="container-page flex items-center gap-1 py-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                item.accent
                  ? "text-brand-600 hover:bg-brand-50"
                  : "text-ink-700 hover:bg-ink-50 hover:text-ink-900"
              }`}
            >
              {item.label}
              {item.accent && <span className="ml-1 text-[10px]">●</span>}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile search + nav */}
      {mobileOpen && (
        <div className="border-t border-ink-100 bg-white lg:hidden">
          <div className="container-page py-3">
            <form onSubmit={submit} className="relative mb-3">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search…"
                className="input pl-10"
              />
            </form>
            <ul className="space-y-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-md px-3 py-2 text-sm font-medium ${
                      item.accent ? "text-brand-600" : "text-ink-700"
                    } hover:bg-ink-50`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
