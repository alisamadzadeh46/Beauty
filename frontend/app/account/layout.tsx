"use client";

import { Heart, LogOut, MapPin, Package, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/account",            label: "Profile",   icon: UserIcon },
  { href: "/account/orders",     label: "Orders",    icon: Package },
  { href: "/account/addresses",  label: "Addresses", icon: MapPin },
  { href: "/account/wishlist",   label: "Wishlist",  icon: Heart },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const { user, hydrated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (hydrated && !user) router.push("/login?next=/account");
  }, [user, hydrated, router]);

  if (!user) return null;

  return (
    <>
      <Header />
      <div className="container-page py-8">
        <h1 className="mb-6 font-display text-3xl">My Account</h1>
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <nav className="card h-fit overflow-hidden">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2 border-b border-ink-50 px-4 py-3 text-sm last:border-0",
                  pathname === href ? "bg-brand-50 text-brand-700" : "hover:bg-ink-50",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
            <button
              onClick={() => { logout(); router.push("/"); }}
              className="flex w-full items-center gap-2 border-t border-ink-100 px-4 py-3 text-sm text-ink-600 hover:bg-ink-50"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </nav>

          <div>{children}</div>
        </div>
      </div>
      <Footer />
    </>
  );
}
