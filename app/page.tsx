"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import {
  IndianRupee,
  PackageCheck,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  DashboardSummary,
  getDashboardSummary,
} from "@/services/adminService";
import { getSales, SaleEntry } from "@/services/salesService";

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function Home() {
  const [selectedMonth, setSelectedMonth] = useState("");
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [sales, setSales] = useState<SaleEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const monthId = useId();
  const captionId = useId();

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setIsLoading(true);
      try {
        const [summaryData, salesData] = await Promise.all([
          getDashboardSummary(selectedMonth || undefined),
          getSales(),
        ]);
        if (!active) return;
        setSummary(summaryData);
        setSales(salesData);
        if (!selectedMonth && summaryData.month) {
          setSelectedMonth(summaryData.month);
        }
      } catch {
        // Error toast handled by apiClient interceptor
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, [selectedMonth]);

  const data: DashboardSummary = summary ?? {
    month: selectedMonth,
    totalGlass: 0,
    totalGoliPet: 0,
    totalCrates: 0,
    saleAmount: 0,
    receivedAmount: 0,
    balanceAmount: 0,
    grossProfit: 0,
    generalExpense: 0,
    sodaExpense: 0,
    totalExpense: 0,
    netProfit: 0,
  };

  const latestSales = useMemo(() => {
    const activeMonth = selectedMonth || summary?.month || "";
    const filtered = activeMonth
      ? sales.filter((entry) => entry.date.slice(0, 7) === activeMonth)
      : sales;
    return filtered.slice(0, 10);
  }, [sales, selectedMonth, summary?.month]);

  return (
    <div className="space-y-6">
      {/* Month Header */}
      <div className="flex items-center justify-between gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 sm:px-6">
        <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
          Dashboard
        </h1>

        <div className="shrink-0">
          <label htmlFor={monthId} className="sr-only">
            Select Month
          </label>
          <input
            id={monthId}
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)] sm:text-sm"
          />
        </div>
      </div>

      {/* Month-wise Cumulative KPI Grid */}
      <section
        aria-label="Monthly cumulative metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        {/* Total Crates */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
              Total Crates
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]">
              <PackageCheck aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
            {isLoading && !summary ? "..." : data.totalCrates.toLocaleString("en-IN")}
          </p>
          <p className="mt-1.5 text-xs text-[var(--foreground-muted)]">
            Glass: {data.totalGlass.toLocaleString("en-IN")} · Goli Pet:{" "}
            {data.totalGoliPet.toLocaleString("en-IN")}
          </p>
        </div>

        {/* Sale Amount */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
              Sale Amount
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]">
              <ShoppingBag aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
            {isLoading && !summary ? "..." : formatCurrency(data.saleAmount)}
          </p>
          <p className="mt-1.5 text-xs text-[var(--foreground-muted)]">
            Cumulative across all shops
          </p>
        </div>

        {/* Received Amount */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
              Received Amount
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-gold-soft)] text-[var(--brand-gold)]">
              <Wallet aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[var(--brand-gold)]">
            {isLoading && !summary ? "..." : formatCurrency(data.receivedAmount)}
          </p>
          <p className="mt-1.5 text-xs text-[var(--foreground-muted)]">
            Sales + payment collections
          </p>
        </div>

        {/* Balance */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
              Balance
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]">
              <IndianRupee aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p
            className={`mt-3 text-2xl font-bold tracking-tight tabular-nums ${
              data.balanceAmount > 0
                ? "text-[var(--brand-crimson)]"
                : "text-[var(--foreground)]"
            }`}
          >
            {isLoading && !summary ? "..." : formatCurrency(data.balanceAmount)}
          </p>
          <p className="mt-1.5 text-xs text-[var(--foreground-muted)]">
            {data.balanceAmount > 0 ? "Pending collection" : "Settled"}
          </p>
        </div>

        {/* Net Profit (Shop Profit - Total Expenses) */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-muted)]">
              Profit
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]">
              <TrendingUp aria-hidden="true" className="h-4 w-4" />
            </span>
          </div>
          <p
            className={`mt-3 text-2xl font-bold tracking-tight tabular-nums ${
              data.netProfit < 0
                ? "text-[var(--brand-crimson)]"
                : "text-[var(--foreground)]"
            }`}
          >
            {isLoading && !summary ? "..." : formatCurrency(data.netProfit)}
          </p>
          <p className="mt-1.5 text-xs text-[var(--foreground-muted)]">
            Shops {formatCurrency(data.grossProfit)} − Exp{" "}
            {formatCurrency(data.totalExpense)} (Gen{" "}
            {formatCurrency(data.generalExpense)} + Soda{" "}
            {formatCurrency(data.sodaExpense)})
          </p>
        </div>
      </section>

      {/* Latest Sale Entries */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
            Latest Sale Entries
          </h2>
          <Link
            href="/sales"
            className="text-xs font-semibold text-[var(--brand-crimson)] underline-offset-4 hover:underline"
          >
            View All →
          </Link>
        </div>

        {isLoading && sales.length === 0 ? (
          <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
            Loading latest sale entries...
          </div>
        ) : latestSales.length === 0 ? (
          <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
            No sale entries found for {selectedMonth || data.month || "this month"}.
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby={captionId}
            className="sale-table-wrapper w-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
          >
            <table className="sale-table w-full text-left text-sm">
              <caption id={captionId} className="sr-only">
                Latest Sale Entries
              </caption>
              <thead>
                <tr className="bg-[var(--surface-muted)] text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                  <th scope="col" className="rounded-tl-xl px-4 py-3.5 whitespace-nowrap">
                    S.No
                  </th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                    Shop Name
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                    Glass
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                    Goli Pet
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                    Sale Amount
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                    Discount Amount
                  </th>
                  <th scope="col" className="rounded-tr-xl px-4 py-3.5 text-right whitespace-nowrap">
                    Received Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {latestSales.map((entry, idx) => (
                  <tr
                    key={entry.id}
                    className="transition-colors hover:bg-[var(--surface-muted)]/50"
                  >
                    <td
                      data-label="S.No"
                      className="px-4 py-3.5 font-semibold tabular-nums text-[var(--foreground-muted)]"
                    >
                      {idx + 1}
                    </td>
                    <td
                      data-label="Date"
                      className="px-4 py-3.5 whitespace-nowrap tabular-nums text-[var(--foreground)]"
                    >
                      {entry.date}
                    </td>
                    <td
                      data-label="Shop Name"
                      className="px-4 py-3.5 font-semibold text-[var(--foreground)]"
                    >
                      {entry.shopName}
                    </td>
                    <td
                      data-label="Glass"
                      className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                    >
                      {entry.glass}
                    </td>
                    <td
                      data-label="Goli Pet"
                      className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                    >
                      {entry.goliPet}
                    </td>
                    <td
                      data-label="Sale Amount"
                      className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--foreground)]"
                    >
                      {formatCurrency(entry.saleAmount)}
                    </td>
                    <td
                      data-label="Discount Amount"
                      className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground-muted)]"
                    >
                      {formatCurrency(entry.discountAmount)}
                    </td>
                    <td
                      data-label="Received Amount"
                      className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--brand-gold)]"
                    >
                      {formatCurrency(entry.receivedAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
