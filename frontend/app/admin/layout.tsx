"use client";

import {
  BookOpen,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  ShoppingBag,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin",            label: "Dashboard",  icon: LayoutDashboard },
  { href: "/admin/products",   label: "Products",   icon: Package },
  { href: "/admin/categories", label: "Categories", icon: BookOpen },
  { href: "/admin/brands",     label: "Brands",     icon: Tag },
  { href: "/admin/orders",     label: "Orders",     icon: ShoppingBag },
  { href: "/admin/users",      label: "Users",      icon: Users },
  { href: "/admin/reviews",    label: "Reviews",    icon: MessageSquare },
  { href: "/admin/stories",    label: "Stories",    icon: Sparkles },
  { href: "/admin/banners",    label: "Banners",    icon: ImageIcon },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, hydrated, logout } = useAuth();

  useEffect(() => {
    if (!hydrated) return;
    if (!user) router.push("/login?next=/admin");
    else if (!user.is_staff) router.push("/account");
  }, [user, hydrated, router]);

  if (!user || !user.is_staff) return null;

  return (
    <div className="flex min-h-screen bg-ink-50">
      <aside className="w-60 shrink-0 border-r border-ink-100 bg-white">
        <Link href="/admin" className="block px-5 py-5 font-display text-xl text-brand-700">
          Beauty <span className="text-ink-400">Admin</span>
        </Link>
        <nav className="px-2">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "mb-0.5 flex items-center gap-3 rounded-md px-3 py-2 text-sm",
                  active ? "bg-brand-50 text-brand-700" : "text-ink-700 hover:bg-ink-50",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-ink-100 bg-white px-6 py-3">
          <div className="text-sm text-ink-500">Signed in as <span className="font-medium text-ink-800">{user.email}</span></div>
          <button onClick={() => { logout(); router.push("/"); }} className="btn-ghost text-sm">
            <LogOut className="mr-1.5 h-4 w-4" /> Sign out
          </button>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
