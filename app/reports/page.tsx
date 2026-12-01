"use client";

import React, { useId, useState } from "react";

interface MonthlySaleRow {
  id: string;
  shopName: string;
  saleCrate: number;
  saleAmount: number;
  profit: number;
  receivedAmount: number;
}

const MONTHLY_REPORT_DATA: MonthlySaleRow[] = [
  {
    id: "rep-1",
    shopName: "Sri Murugan Cool Bar",
    saleCrate: 320,
    saleAmount: 115200,
    profit: 24800,
    receivedAmount: 112000,
  },
  {
    id: "rep-2",
    shopName: "Anandha Bakery & Mart",
    saleCrate: 410,
    saleAmount: 151700,
    profit: 33400,
    receivedAmount: 145000,
  },
  {
    id: "rep-3",
    shopName: "Kaveri Super Market",
    saleCrate: 275,
    saleAmount: 99000,
    profit: 21150,
    receivedAmount: 99000,
  },
  {
    id: "rep-4",
    shopName: "Senthil Fresh Juice",
    saleCrate: 190,
    saleAmount: 66500,
    profit: 14250,
    receivedAmount: 64000,
  },
];

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ReportsPage() {
  const [selectedMonth, setSelectedMonth] = useState("2026-11");
  const captionId = useId();
  const monthId = useId();

  const totals = MONTHLY_REPORT_DATA.reduce(
    (acc, row) => ({
      saleCrate: acc.saleCrate + row.saleCrate,
      saleAmount: acc.saleAmount + row.saleAmount,
      profit: acc.profit + row.profit,
      receivedAmount: acc.receivedAmount + row.receivedAmount,
    }),
    { saleCrate: 0, saleAmount: 0, profit: 0, receivedAmount: 0 }
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 sm:px-6">
        <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
          Monthly Sale Report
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

      {/* Monthly Sale Report Table */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
        <div
          tabIndex={0}
          role="region"
          aria-labelledby={captionId}
          className="sale-table-wrapper w-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
        >
          <table className="sale-table w-full text-left text-sm">
            <caption id={captionId} className="sr-only">
              Monthly Sale Report for {selectedMonth}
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
                <th scope="col" className="rounded-tr-xl px-4 py-3.5 text-right whitespace-nowrap">
                  Received Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {MONTHLY_REPORT_DATA.map((row, idx) => (
                <tr
                  key={row.id}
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
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--surface-muted)]/70 font-bold">
                <td data-label="S.No" className="rounded-bl-xl px-4 py-3.5 text-[var(--foreground-muted)]">
                  Total
                </td>
                <td data-label="Shop Name" className="px-4 py-3.5 text-[var(--foreground)]">
                  {MONTHLY_REPORT_DATA.length} Shops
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
                <td data-label="Received Amount" className="rounded-br-xl px-4 py-3.5 text-right tabular-nums text-[var(--brand-gold)]">
                  {formatCurrency(totals.receivedAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
