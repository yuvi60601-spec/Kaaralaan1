import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  PackageCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

const KPI_CARDS = [
  {
    label: "Daily Crates Dispatched",
    value: "4,820",
    delta: "+12.4%",
    note: "vs yesterday across 18 routes",
    icon: PackageCheck,
  },
  {
    label: "Today's Gross Sales",
    value: "₹2,41,000",
    delta: "+8.9%",
    note: "64% wholesale · 36% direct retail",
    icon: ShoppingBag,
  },
  {
    label: "Top Flavor",
    value: "Paneer Soda",
    delta: "34% share",
    note: "Followed by Nannari & Ginger",
    icon: Sparkles,
  },
  {
    label: "Bottle Return Rate",
    value: "94.6%",
    delta: "+1.8%",
    note: "Glass crate turnaround",
    icon: BarChart3,
  },
];

export default function Home() {
  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[var(--brand-crimson-soft)] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[var(--brand-gold-soft)] blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-gold)]">
              <span className="h-2 w-2 rounded-full bg-[var(--brand-crimson)]" />
              Kaaraalan Goli Soda · Command Center
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
              Crafted Tradition, Modern Operations
            </h1>
            <p className="text-sm leading-relaxed text-[var(--foreground-muted)] sm:text-base">
              Monitor daily bottling runs, distributor crate orders, and margin
              reports from a unified workspace. Use the mega menu above to jump
              into any module.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/sales"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-crimson)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-crimson-hover)]"
            >
              <span>Open Sales</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              href="/reports"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--brand-crimson)] hover:text-[var(--brand-crimson)]"
            >
              <span>View Reports</span>
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Grid */}
      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {KPI_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
                  {card.label}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
                  {card.value}
                </span>
                <span className="rounded-full bg-[var(--brand-gold-soft)] px-2 py-0.5 text-xs font-bold text-[var(--brand-gold)]">
                  {card.delta}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--foreground-muted)]">
                {card.note}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
