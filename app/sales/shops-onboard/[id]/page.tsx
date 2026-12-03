"use client";

import React, { Suspense, useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  IndianRupee,
  MapPin,
  PackageCheck,
  Store,
  Wallet,
} from "lucide-react";
import {
  getShopMonthlyLedger,
  ShopMonthlyLedger,
} from "@/services/shopsService";

function getMapHref(loc: string): string {
  const trimmed = loc.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;
}

function getLocationLabel(loc: string): string {
  const trimmed = loc.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return "Open Map";
  }
  return trimmed;
}

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function ShopMonthlyDetailsContent() {
  const params = useParams<{ id: string }>();
  const shopId = params?.id;

  const [ledger, setLedger] = useState<ShopMonthlyLedger | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState("");

  const captionId = useId();
  const monthId = useId();

  useEffect(() => {
    if (!shopId) return;
    let active = true;

    const loadLedger = async () => {
      setIsLoading(true);
      try {
        const data = await getShopMonthlyLedger(
          shopId,
          selectedMonth || undefined
        );
        if (!active) return;
        setLedger(data);
        if (!selectedMonth && data.month) {
          setSelectedMonth(data.month);
        }
      } catch {
        if (active) {
          setLedger(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadLedger();
    return () => {
      active = false;
    };
  }, [shopId, selectedMonth]);

  const shop = ledger?.shop ?? null;
  const monthlyEntries = useMemo(() => ledger?.entries ?? [], [ledger]);
  const monthlyPayments = useMemo(() => ledger?.payments ?? [], [ledger]);
  const summary = ledger?.summary ?? {
    totalGlass: 0,
    totalGoliPet: 0,
    totalCrates: 0,
    totalSale: 0,
    totalDiscount: 0,
    totalCost: 0,
    totalReceived: 0,
    balance: 0,
  };

  const ledgerRows = useMemo(() => {
    type RawRow =
      | {
          kind: "sale";
          id: string;
          date: string;
          createdAt: string;
          glass: number;
          goliPet: number;
          totalCrates: number;
          cost: number;
          received: number;
        }
      | {
          kind: "payment";
          id: string;
          date: string;
          createdAt: string;
          received: number;
          note: string;
        };

    const combined: RawRow[] = [
      ...monthlyEntries.map((entry) => ({
        kind: "sale" as const,
        id: `sale-${entry.id}`,
        date: entry.date,
        createdAt: entry.createdAt || "",
        glass: entry.glass,
        goliPet: entry.goliPet,
        totalCrates: entry.glass + entry.goliPet,
        cost: Math.max(0, entry.saleAmount - (entry.discountAmount || 0)),
        received: entry.receivedAmount,
      })),
      ...monthlyPayments.map((payment) => ({
        kind: "payment" as const,
        id: `payment-${payment.id}`,
        date: payment.date,
        createdAt: payment.createdAt || "",
        received: payment.amount,
        note: payment.note,
      })),
    ];

    combined.sort((a, b) => {
      const dateCmp = a.date.localeCompare(b.date);
      if (dateCmp !== 0) return dateCmp;
      const timeCmp = a.createdAt.localeCompare(b.createdAt);
      if (timeCmp !== 0) return timeCmp;
      if (a.kind === b.kind) return 0;
      return a.kind === "sale" ? -1 : 1;
    });

    let runningBalance = shop?.pendingBalance ?? 0;
    return combined.map((row) => {
      if (row.kind === "sale") {
        runningBalance = Math.max(
          0,
          Number((runningBalance + row.cost - row.received).toFixed(2))
        );
      } else {
        runningBalance = Math.max(
          0,
          Number((runningBalance - row.received).toFixed(2))
        );
      }
      return {
        ...row,
        balance: runningBalance,
      };
    });
  }, [monthlyEntries, monthlyPayments, shop?.pendingBalance]);

  return (
    <div className="space-y-6">
      {/* Top Navigation & Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-start gap-3">
          <Link
            href="/sales/shops-onboard"
            aria-label="Back to Shops"
            className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--foreground)] transition-colors hover:border-[var(--brand-crimson)] hover:text-[var(--brand-crimson)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </Link>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
                {isLoading && !shop
                  ? "Loading shop..."
                  : shop?.shopName || "Shop Not Found"}
              </h1>
              {shop && (
                <a
                  href={getMapHref(shop.location)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={shop.location}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-semibold text-[var(--foreground-muted)] transition-colors hover:text-[var(--brand-crimson)]"
                >
                  <MapPin aria-hidden="true" className="h-3 w-3 text-[var(--brand-gold)]" />
                  <span className="max-w-[11rem] truncate">
                    {getLocationLabel(shop.location)}
                  </span>
                  <ExternalLink aria-hidden="true" className="h-2.5 w-2.5 opacity-75" />
                </a>
              )}
            </div>
            {shop && (
              <p className="mt-1 text-xs font-medium text-[var(--foreground-muted)]">
                Glass Rate: <span className="font-bold text-[var(--foreground)]">₹{shop.glassRate}</span>
                {" · "}
                Golipet Rate: <span className="font-bold text-[var(--foreground)]">₹{shop.golipetRate}</span>
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0 self-end sm:self-auto">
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

      {!isLoading && !shop ? (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-8 text-center">
          <Store aria-hidden="true" className="mx-auto h-8 w-8 text-[var(--foreground-muted)]" />
          <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
            Shop details could not be found.
          </p>
          <Link
            href="/sales/shops-onboard"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-crimson)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-crimson-hover)]"
          >
            Back to Shops
          </Link>
        </div>
      ) : (
        <>
          {/* Monthly Summary KPI Cards */}
          <section
            aria-label="Monthly shop summary"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                  Total Crates Delivered
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]">
                  <PackageCheck aria-hidden="true" className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-[var(--foreground)]">
                {summary.totalCrates.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                Glass: {summary.totalGlass.toLocaleString("en-IN")} · Goli Pet:{" "}
                {summary.totalGoliPet.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                  Total Cost
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--foreground)]">
                  <IndianRupee aria-hidden="true" className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-[var(--foreground)]">
                {formatCurrency(summary.totalCost)}
              </p>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                {summary.totalDiscount > 0
                  ? `Gross ${formatCurrency(summary.totalSale)} · Disc ${formatCurrency(summary.totalDiscount)}`
                  : `${monthlyEntries.length} delivery ${monthlyEntries.length === 1 ? "entry" : "entries"}`}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                  Payment Received
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand-gold-soft)] text-[var(--brand-gold)]">
                  <Wallet aria-hidden="true" className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-[var(--brand-gold)]">
                {formatCurrency(summary.totalReceived)}
              </p>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                Collected in {selectedMonth || ledger?.month || "selected month"}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                  Balance
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]">
                  <IndianRupee aria-hidden="true" className="h-4 w-4" />
                </span>
              </div>
              <p
                className={`mt-3 text-2xl font-bold tabular-nums ${
                  summary.balance > 0
                    ? "text-[var(--brand-crimson)]"
                    : "text-[var(--foreground)]"
                }`}
              >
                {formatCurrency(summary.balance)}
              </p>
              <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                {summary.balance > 0
                  ? "Pending collection"
                  : summary.balance < 0
                    ? "Advance paid"
                    : "Settled"}
              </p>
            </div>
          </section>

          {/* Monthly Delivery Entries Table */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
            {isLoading ? (
              <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
                Loading monthly entries...
              </div>
            ) : ledgerRows.length === 0 ? (
              <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
                No deliveries or payments recorded for {selectedMonth || ledger?.month || "this month"}.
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
                    Monthly deliveries for {shop?.shopName} in {selectedMonth}
                  </caption>
                  <thead>
                    <tr className="bg-[var(--surface-muted)] text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                      <th scope="col" className="rounded-tl-xl px-4 py-3.5 whitespace-nowrap">
                        S.No
                      </th>
                      <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                        Date
                      </th>
                      <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                        Glass
                      </th>
                      <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                        Goli Pet
                      </th>
                      <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                        Total Crates
                      </th>
                      <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                        Cost
                      </th>
                      <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                        Received
                      </th>
                      <th scope="col" className="rounded-tr-xl px-4 py-3.5 text-right whitespace-nowrap">
                        Balance
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {ledgerRows.map((row, idx) => (
                      <tr
                        key={row.id}
                        className={`transition-colors hover:bg-[var(--surface-muted)]/50 ${
                          row.kind === "payment" ? "bg-[var(--brand-gold-soft)]/25" : ""
                        }`}
                      >
                        <td
                          data-label="S.No"
                          className="px-4 py-3.5 font-semibold tabular-nums text-[var(--foreground-muted)]"
                        >
                          {idx + 1}
                        </td>
                        <td
                          data-label="Date"
                          className="px-4 py-3.5 whitespace-nowrap font-medium tabular-nums text-[var(--foreground)]"
                        >
                          {row.date}
                        </td>
                        <td
                          data-label="Glass"
                          className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                        >
                          {row.kind === "sale" ? row.glass : "—"}
                        </td>
                        <td
                          data-label="Goli Pet"
                          className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                        >
                          {row.kind === "sale" ? row.goliPet : "—"}
                        </td>
                        <td
                          data-label="Total Crates"
                          className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--foreground)]"
                        >
                          {row.kind === "sale" ? row.totalCrates : "—"}
                        </td>
                        <td
                          data-label="Cost"
                          className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--foreground)]"
                        >
                          {row.kind === "sale" ? (
                            formatCurrency(row.cost)
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-[var(--brand-gold-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--brand-gold)]">
                              {row.note ? `Payment · ${row.note}` : "Payment"}
                            </span>
                          )}
                        </td>
                        <td
                          data-label="Received"
                          className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--brand-gold)]"
                        >
                          {formatCurrency(row.received)}
                        </td>
                        <td
                          data-label="Balance"
                          className={`px-4 py-3.5 text-right font-semibold tabular-nums ${
                            row.balance > 0
                              ? "text-[var(--brand-crimson)]"
                              : "text-[var(--foreground-muted)]"
                          }`}
                        >
                          {formatCurrency(row.balance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default function ShopMonthlyDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-8 text-sm text-[var(--foreground-muted)]">
          Loading shop monthly ledger...
        </div>
      }
    >
      <ShopMonthlyDetailsContent />
    </Suspense>
  );
}
