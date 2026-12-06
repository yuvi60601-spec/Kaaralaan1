"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Filter, Calendar, FileText, FileSpreadsheet, X } from "lucide-react";
import {
  getMonthlySaleReport,
  getDateRangeSaleReport,
  MonthlySaleReport,
} from "@/services/adminService";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

interface DateRange {
  from: string;
  to: string;
}

export default function ReportsPage() {
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedShops, setSelectedShops] = useState<string[]>([]);
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({ from: "", to: "" });
  const [activeDateRange, setActiveDateRange] = useState<DateRange | null>(null);
  const [report, setReport] = useState<MonthlySaleReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const captionId = useId();
  const monthId = useId();
  const dateFilterId = useId();

  useEffect(() => {
    let active = true;

    const loadReport = async () => {
      setIsLoading(true);
      try {
        let data: MonthlySaleReport;
        if (activeDateRange) {
          data = await getDateRangeSaleReport(activeDateRange.from, activeDateRange.to);
        } else {
          data = await getMonthlySaleReport(selectedMonth || undefined);
        }
        if (!active) return;
        setReport(data);
        if (!activeDateRange && !selectedMonth && data.month) {
          setSelectedMonth(data.month);
        }
        setSelectedShops([]);
      } catch {
        // Error toast handled by apiClient interceptor
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadReport();
    return () => { active = false; };
  }, [selectedMonth, activeDateRange]);

  const rows = report?.rows ?? [];
  const allTotals = rows.reduce(
    (acc, row) => ({
      saleCrate: acc.saleCrate + row.saleCrate,
      saleAmount: acc.saleAmount + row.saleAmount,
      profit: acc.profit + row.profit,
      receivedAmount: acc.receivedAmount + row.receivedAmount,
      balanceAmount: acc.balanceAmount + row.balanceAmount,
    }),
    { saleCrate: 0, saleAmount: 0, profit: 0, receivedAmount: 0, balanceAmount: 0 }
  );

  // Get filtered rows based on selected shops
  const filteredRows = selectedShops.length > 0 
    ? rows.filter(row => selectedShops.includes(row.shopName))
    : rows;

  // Calculate totals for selected shops or all shops
  const displayTotals = selectedShops.length > 0
    ? filteredRows.reduce(
        (acc, row) => ({
          saleCrate: acc.saleCrate + row.saleCrate,
          saleAmount: acc.saleAmount + row.saleAmount,
          profit: acc.profit + row.profit,
          receivedAmount: acc.receivedAmount + row.receivedAmount,
          balanceAmount: acc.balanceAmount + row.balanceAmount,
        }),
        { saleCrate: 0, saleAmount: 0, profit: 0, receivedAmount: 0, balanceAmount: 0 }
      )
    : allTotals;

  const handleShopSelection = (shopName: string) => {
    setSelectedShops(prev => 
      prev.includes(shopName)
        ? prev.filter(name => name !== shopName)
        : [...prev, shopName]
    );
  };

  const selectAllShops = () => {
    if (selectedShops.length === rows.length) {
      setSelectedShops([]);
    } else {
      setSelectedShops(rows.map(row => row.shopName));
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(16);
    doc.text("Monthly Sale Report", 14, 15);
    doc.setFontSize(10);
    doc.text(
      activeDateRange
        ? `Date Range: ${activeDateRange.from} to ${activeDateRange.to}`
        : `Month: ${selectedMonth || report?.month || "All Months"}`,
      14,
      22
    );
    if (selectedShops.length > 0) {
      doc.text(`Selected Shops: ${selectedShops.length} shops`, 14, 29);
    }
    
    // Table data
    const tableData = filteredRows.map((row, idx) => [
      idx + 1,
      row.shopName,
      row.saleCrate.toLocaleString("en-IN"),
      formatCurrency(row.saleAmount),
      formatCurrency(row.profit),
      formatCurrency(row.receivedAmount),
      formatCurrency(row.balanceAmount)
    ]);

    // Add summary row
    tableData.push([
      "TOTAL",
      `${filteredRows.length} Shop${filteredRows.length !== 1 ? 's' : ''}`,
      displayTotals.saleCrate.toLocaleString("en-IN"),
      formatCurrency(displayTotals.saleAmount),
      formatCurrency(displayTotals.profit),
      formatCurrency(displayTotals.receivedAmount),
      formatCurrency(displayTotals.balanceAmount)
    ]);

    autoTable(doc, {
      head: [["S.No", "Shop Name", "Sale Crate", "Sale Amount", "Profit", "Received Amount", "Balance Amount"]],
      body: tableData,
      startY: 35,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [41, 128, 185] }
    });

    doc.save(`sales-report-${selectedMonth || new Date().toISOString().slice(0, 7)}.pdf`);
  };

  const exportToExcel = () => {
    const workbook = XLSX.utils.book_new();
    
    // Create data array with proper string conversion
    const data: (string | number)[][] = [
      ["Monthly Sale Report"],
      [
        activeDateRange
          ? `Date Range: ${activeDateRange.from} to ${activeDateRange.to}`
          : `Month: ${selectedMonth || report?.month || "All Months"}`,
      ],
    ];
    
    if (selectedShops.length > 0) {
      data.push([`Selected Shops: ${selectedShops.length} shops`]);
    }
    
    data.push([], ["S.No", "Shop Name", "Sale Crate", "Sale Amount", "Profit", "Received Amount", "Balance Amount"]);

    filteredRows.forEach((row, idx) => {
      data.push([
        idx + 1,
        row.shopName,
        row.saleCrate,
        row.saleAmount,
        row.profit,
        row.receivedAmount,
        row.balanceAmount
      ]);
    });

    // Add totals row
    data.push([
      "TOTAL",
      `${filteredRows.length} Shop${filteredRows.length !== 1 ? 's' : ''}`,
      displayTotals.saleCrate,
      displayTotals.saleAmount,
      displayTotals.profit,
      displayTotals.receivedAmount,
      displayTotals.balanceAmount
    ]);

    const worksheet = XLSX.utils.aoa_to_sheet(data);
    
    // Style the header row
    worksheet["!cols"] = [
      { wch: 8 },  // S.No
      { wch: 30 }, // Shop Name
      { wch: 12 }, // Sale Crate
      { wch: 15 }, // Sale Amount
      { wch: 15 }, // Profit
      { wch: 18 }, // Received Amount
      { wch: 18 }, // Balance Amount
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, "Sales Report");
    
    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `sales-report-${selectedMonth || new Date().toISOString().slice(0, 7)}.xlsx`);
  };

  const applyDateFilter = () => {
    if (!dateRange.from || !dateRange.to) return;
    setActiveDateRange({ from: dateRange.from, to: dateRange.to });
    setSelectedMonth(""); // clear month picker when date range is active
    setShowDateFilter(false);
  };

  const clearDateFilter = () => {
    setDateRange({ from: "", to: "" });
    setActiveDateRange(null);
    setShowDateFilter(false);
  };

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

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Export Buttons */}
          <div className="flex gap-2">
            <button
              onClick={exportToPDF}
              disabled={rows.length === 0}
              className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none transition-colors hover:bg-[var(--surface)] focus:border-[var(--brand-crimson)] disabled:opacity-50 sm:text-sm"
            >
              <FileText size={16} />
              PDF
            </button>
            <button
              onClick={exportToExcel}
              disabled={rows.length === 0}
              className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none transition-colors hover:bg-[var(--surface)] focus:border-[var(--brand-crimson)] disabled:opacity-50 sm:text-sm"
            >
              <FileSpreadsheet size={16} />
              Excel
            </button>
          </div>

          {/* Date Filter Button */}
          <div className="relative">
            <button
              onClick={() => setShowDateFilter(!showDateFilter)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold outline-none transition-colors sm:text-sm ${
                activeDateRange
                  ? "border-[var(--brand-crimson)] bg-[var(--brand-crimson)]/10 text-[var(--brand-crimson)]"
                  : "border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--foreground)] hover:bg-[var(--surface)]"
              }`}
            >
              <Filter size={16} />
              {activeDateRange ? (
                <span>
                  {activeDateRange.from} → {activeDateRange.to}
                </span>
              ) : (
                "Date Filter"
              )}
              {activeDateRange && (
                <span
                  role="button"
                  aria-label="Clear date filter"
                  onClick={(e) => { e.stopPropagation(); clearDateFilter(); }}
                  className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand-crimson)] text-white"
                >
                  <X size={10} />
                </span>
              )}
            </button>

            {/* Date Filter Popup */}
            {showDateFilter && (
              <div className="absolute right-0 top-full z-10 mt-2 w-72 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-lg">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[var(--foreground)]">
                      <Calendar className="mr-2 inline" size={16} />
                      Select Date Range
                    </h3>
                    <button
                      onClick={() => setShowDateFilter(false)}
                      className="text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                    >
                      ×
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <label htmlFor={`${dateFilterId}-from`} className="block text-xs font-medium text-[var(--foreground-muted)] mb-1">
                        From Date
                      </label>
                      <input
                        id={`${dateFilterId}-from`}
                        type="date"
                        value={dateRange.from}
                        onChange={(e) => setDateRange({...dateRange, from: e.target.value})}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--brand-crimson)]"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor={`${dateFilterId}-to`} className="block text-xs font-medium text-[var(--foreground-muted)] mb-1">
                        To Date
                      </label>
                      <input
                        id={`${dateFilterId}-to`}
                        type="date"
                        value={dateRange.to}
                        onChange={(e) => setDateRange({...dateRange, to: e.target.value})}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--brand-crimson)]"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={applyDateFilter}
                      disabled={!dateRange.from || !dateRange.to}
                      className="flex-1 rounded-xl bg-[var(--brand-crimson)] px-3 py-2 text-xs font-semibold text-white outline-none transition-colors hover:bg-[var(--brand-crimson-dark)] disabled:opacity-50"
                    >
                      Apply Filter
                    </button>
                    <button
                      onClick={clearDateFilter}
                      className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none transition-colors hover:bg-[var(--surface)]"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Month Selection — disabled while a date-range filter is active */}
          <div className="shrink-0">
            <label htmlFor={monthId} className="sr-only">
              Select Month
            </label>
            <input
              id={monthId}
              type="month"
              value={selectedMonth}
              disabled={!!activeDateRange}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            />
          </div>
        </div>
      </div>

      {/* Selected Shops Summary */}
      {selectedShops.length > 0 && (
        <div className="rounded-3xl border border-[var(--brand-crimson)]/20 bg-[var(--brand-crimson)]/5 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-[var(--brand-crimson)]">
                Selected Shops: {selectedShops.length} shop{selectedShops.length !== 1 ? 's' : ''}
              </h3>
              <p className="mt-1 text-sm text-[var(--foreground-muted)]">
                {selectedShops.join(", ")}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              <div className="text-center">
                <div className="font-semibold text-[var(--foreground)]">Sale Amount</div>
                <div className="text-lg font-bold text-[var(--foreground)]">{formatCurrency(displayTotals.saleAmount)}</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-[var(--brand-crimson)]">Profit</div>
                <div className="text-lg font-bold text-[var(--brand-crimson)]">{formatCurrency(displayTotals.profit)}</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-[var(--brand-gold)]">Received</div>
                <div className="text-lg font-bold text-[var(--brand-gold)]">{formatCurrency(displayTotals.receivedAmount)}</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-[var(--foreground)]">Balance</div>
                <div className={`text-lg font-bold ${displayTotals.balanceAmount > 0 ? "text-[var(--brand-crimson)]" : "text-[var(--foreground)]"}`}>
                  {formatCurrency(displayTotals.balanceAmount)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shop Selection Controls */}
      {rows.length > 0 && (
        <div className="flex items-center justify-between rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={selectAllShops}
              className="text-sm font-semibold text-[var(--brand-crimson)] hover:underline"
            >
              {selectedShops.length === rows.length ? "Deselect All" : "Select All"} Shops
            </button>
            <span className="text-sm text-[var(--foreground-muted)]">
              {selectedShops.length} of {rows.length} shops selected
            </span>
          </div>
          <div className="text-sm text-[var(--foreground-muted)]">
            Click on shop names to select/deselect for export
          </div>
        </div>
      )}

      {/* Monthly Sale Report Table */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
        {isLoading ? (
          <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
            Loading monthly sale report...
          </div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
            {activeDateRange
              ? `No sales recorded from ${activeDateRange.from} to ${activeDateRange.to}.`
              : `No sales recorded for ${selectedMonth || report?.month || "this month"}.`}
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
                {rows.map((row, idx) => {
                  const isSelected = selectedShops.includes(row.shopName);
                  return (
                    <tr
                      key={row.shopName}
                      className={`transition-colors ${isSelected ? 'bg-[var(--brand-crimson)]/10' : 'hover:bg-[var(--surface-muted)]/50'}`}
                    >
                      <td
                        data-label="S.No"
                        className="px-4 py-3.5 font-semibold tabular-nums text-[var(--foreground-muted)]"
                      >
                        {idx + 1}
                      </td>
                      <td
                        data-label="Shop Name"
                        className="px-4 py-3.5 font-semibold text-[var(--foreground)] cursor-pointer"
                        onClick={() => handleShopSelection(row.shopName)}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${isSelected ? 'bg-[var(--brand-crimson)] border-[var(--brand-crimson)]' : 'border-[var(--border-subtle)]'}`}>
                            {isSelected && (
                              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                              </svg>
                            )}
                          </div>
                          {row.shopName}
                        </div>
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
                  );
                })}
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
                    {allTotals.saleCrate.toLocaleString("en-IN")}
                  </td>
                  <td data-label="Sale Amount" className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]">
                    {formatCurrency(allTotals.saleAmount)}
                  </td>
                  <td data-label="Profit" className="px-4 py-3.5 text-right tabular-nums text-[var(--brand-crimson)]">
                    {formatCurrency(allTotals.profit)}
                  </td>
                  <td data-label="Received Amount" className="px-4 py-3.5 text-right tabular-nums text-[var(--brand-gold)]">
                    {formatCurrency(allTotals.receivedAmount)}
                  </td>
                  <td
                    data-label="Balance Amount"
                    className={`rounded-br-xl px-4 py-3.5 text-right tabular-nums ${
                      allTotals.balanceAmount > 0
                        ? "text-[var(--brand-crimson)]"
                        : "text-[var(--foreground)]"
                    }`}
                  >
                    {formatCurrency(allTotals.balanceAmount)}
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
