"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import {
  getMonthlySaleReport,
  MonthlySaleReport,
} from "@/services/adminService";

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ReportsPage() {
  const [selectedMonth, setSelectedMonth] = useState("");
  const [report, setReport] = useState<MonthlySaleReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const captionId = useId();
  const monthId = useId();

  useEffect(() => {
    let active = true;

    const loadReport = async () => {
      setIsLoading(true);
      try {
        const data = await getMonthlySaleReport(selectedMonth || undefined);
        if (!active) return;
        setReport(data);
        if (!selectedMonth && data.month) {
          setSelectedMonth(data.month);
        }
      } catch {
        // Error toast handled by apiClient interceptor
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadReport();
    return () => {
      active = false;
    };
  }, [selectedMonth]);

  const rows = report?.rows ?? [];
  const totals = rows.reduce(
    (acc, row) => ({
      saleCrate: acc.saleCrate + row.saleCrate,
      saleAmount: acc.saleAmount + row.saleAmount,
      profit: acc.profit + row.profit,
      receivedAmount: acc.receivedAmount + row.receivedAmount,
      balanceAmount: acc.balanceAmount + row.balanceAmount,
    }),
    { saleCrate: 0, saleAmount: 0, profit: 0, receivedAmount: 0, balanceAmount: 0 }
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
            Monthly Sale Report
          </h1>
          {report && (
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
              Buy Price — Glass: ₹{report.glassBuyPrice} · Goli Pet: ₹
              {report.golipetBuyPrice}{" "}
              <Link
                href="/admin/buy-price"
                className="font-semibold text-[var(--brand-crimson)] underline-offset-2 hover:underline"
              >
                Update
              </Link>
            </p>
          )}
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

      {/* Monthly Sale Report Table */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
        {isLoading ? (
          <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
            Loading monthly sale report...
          </div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
            No sales recorded for {selectedMonth || report?.month || "this month"}.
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
                Monthly Sale Report for {selectedMonth || report?.month}
              </caption>
              <thead>
                <tr className="bg-[var(--surface-muted)] text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                  <th scope="col" className="rounded-tl-xl px-4 py-3.5 whitespace-nowrap">
                    S.No
                  </th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                    Shop Name
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                    Sale Crate
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                    Sale Amount
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                    Profit
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                    Received Amount
                  </th>
                  <th scope="col" className="rounded-tr-xl px-4 py-3.5 text-right whitespace-nowrap">
                    Balance Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {rows.map((row, idx) => (
                  <tr
                    key={row.shopName}
                    className="transition-colors hover:bg-[var(--surface-muted)]/50"
                  >
                    <td
                      data-label="S.No"
                      className="px-4 py-3.5 font-semibold tabular-nums text-[var(--foreground-muted)]"
                    >
                      {idx + 1}
                    </td>
                    <td
                      data-label="Shop Name"
                      className="px-4 py-3.5 font-semibold text-[var(--foreground)]"
                    >
                      {row.shopName}
                    </td>
                    <td
                      data-label="Sale Crate"
                      className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                    >
                      {row.saleCrate.toLocaleString("en-IN")}
                    </td>
                    <td
                      data-label="Sale Amount"
                      className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--foreground)]"
                    >
                      {formatCurrency(row.saleAmount)}
                    </td>
                    <td
                      data-label="Profit"
                      className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--brand-crimson)]"
                    >
                      {formatCurrency(row.profit)}
                    </td>
                    <td
                      data-label="Received Amount"
                      className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--brand-gold)]"
                    >
                      {formatCurrency(row.receivedAmount)}
                    </td>
                    <td
                      data-label="Balance Amount"
                      className={`px-4 py-3.5 text-right font-semibold tabular-nums ${
                        row.balanceAmount > 0
                          ? "text-[var(--brand-crimson)]"
                          : "text-[var(--foreground-muted)]"
                      }`}
                    >
                      {formatCurrency(row.balanceAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--surface-muted)]/70 font-bold">
                  <td data-label="S.No" className="rounded-bl-xl px-4 py-3.5 text-[var(--foreground-muted)]">
                    Total
                  </td>
                  <td data-label="Shop Name" className="px-4 py-3.5 text-[var(--foreground)]">
                    {rows.length} {rows.length === 1 ? "Shop" : "Shops"}
                  </td>
                  <td data-label="Sale Crate" className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]">
                    {totals.saleCrate.toLocaleString("en-IN")}
                  </td>
                  <td data-label="Sale Amount" className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]">
                    {formatCurrency(totals.saleAmount)}
                  </td>
                  <td data-label="Profit" className="px-4 py-3.5 text-right tabular-nums text-[var(--brand-crimson)]">
                    {formatCurrency(totals.profit)}
                  </td>
                  <td data-label="Received Amount" className="px-4 py-3.5 text-right tabular-nums text-[var(--brand-gold)]">
                    {formatCurrency(totals.receivedAmount)}
                  </td>
                  <td
                    data-label="Balance Amount"
                    className={`rounded-br-xl px-4 py-3.5 text-right tabular-nums ${
                      totals.balanceAmount > 0
                        ? "text-[var(--brand-crimson)]"
                        : "text-[var(--foreground)]"
                    }`}
                  >
                    {formatCurrency(totals.balanceAmount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
