"use client";

import { Facebook, Instagram, Mail, Twitter, Youtube } from "lucide-react";
import Link from "next/link";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "All products" },
      { href: "/products?featured=true", label: "Featured" },
      { href: "/products?on_sale=true", label: "On sale" },
      { href: "/brands", label: "Brands" },
      { href: "/categories", label: "Categories" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/pages/contact", label: "Contact us" },
      { href: "/pages/shipping", label: "Shipping" },
      { href: "/pages/returns", label: "Returns" },
      { href: "/pages/faq", label: "FAQ" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/pages/about", label: "About Beauty" },
      { href: "/pages/privacy", label: "Privacy policy" },
      { href: "/pages/terms", label: "Terms of service" },
    ],
  },
];

const SOCIAL = [
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Facebook,  href: "#", label: "Facebook" },
  { icon: Twitter,   href: "#", label: "Twitter" },
  { icon: Youtube,   href: "#", label: "YouTube" },
];

export function Footer() {
  return (
    <footer className="mt-20">
      {/* Newsletter band */}
      <div className="bg-gradient-to-br from-brand-50 via-white to-accent-50">
        <div className="container-page grid gap-6 py-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h3 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
              Get 15% off your next order
            </h3>
            <p className="mt-1 text-sm text-ink-600">
              Join the Beauty insider list — tips, drops, and offers in your inbox.
            </p>
          </div>
          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => e.preventDefault()}>
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="email"
                required
                placeholder="you@example.com"
                className="input pl-10"
              />
            </div>
            <button className="btn-primary">Subscribe</button>
          </form>
        </div>
      </div>

      <div className="border-t border-ink-100 bg-white">
        <div className="container-page grid gap-10 py-12 md:grid-cols-5">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 font-display text-base font-bold text-white">B</span>
              <span className="font-display text-2xl font-semibold tracking-tight text-ink-900">beauty</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm text-ink-600">
              A curated shop of beauty, skincare, and cosmetics. 1,500+ brands. 27,000+ products.
              Authentic, fast, and friendly.
            </p>
            <div className="mt-4 flex gap-2">
              {SOCIAL.map(({ icon: Icon, href, label }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-ink-200 text-ink-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                >
                  <Icon className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-900">
                {col.title}
              </h4>
              <ul className="space-y-2 text-sm text-ink-600">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="hover:text-brand-700">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-ink-100 bg-ink-50">
        <div className="container-page flex flex-col items-start justify-between gap-2 py-4 text-xs text-ink-500 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Beauty. All rights reserved.</span>
          <span className="flex items-center gap-3">
            <span>🔒 Secure checkout</span>
            <span>💳 COD available</span>
            <span>↩️ 30-day returns</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
