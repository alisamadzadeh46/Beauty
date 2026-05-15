import { BadgeCheck, Banknote, Headphones, RefreshCw, Truck } from "lucide-react";

const ITEMS = [
  { icon: BadgeCheck, label: "100% Authentic",  desc: "Verified by brand" },
  { icon: Truck,      label: "Fast Delivery",   desc: "Same-day in cities" },
  { icon: RefreshCw,  label: "Easy Returns",    desc: "30-day money-back" },
  { icon: Banknote,   label: "Cash on Delivery",desc: "Pay when you receive" },
  { icon: Headphones, label: "24/7 Support",    desc: "Expert advice" },
];

export function TrustBadges() {
  return (
    <section className="container-page mt-6">
      <div className="card grid grid-cols-2 gap-1 divide-x divide-ink-100 p-1 sm:grid-cols-5 sm:gap-0">
        {ITEMS.map(({ icon: Icon, label, desc }) => (
          <div key={label} className="flex items-center gap-3 px-3 py-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-ink-900">{label}</div>
              <div className="truncate text-[11px] text-ink-500">{desc}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
