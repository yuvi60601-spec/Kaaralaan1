"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  BuyReport,
  createBuyEntry,
  deleteBuyEntry,
  getBuyReport,
  updateOpeningCrateBalance,
} from "@/services/adminService";

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function BuyReportPage() {
  const [selectedMonth, setSelectedMonth] = useState("");
  const [report, setReport] = useState<BuyReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [openingInput, setOpeningInput] = useState("0");
  const [isEditingOpening, setIsEditingOpening] = useState(false);
  const [isSavingOpening, setIsSavingOpening] = useState(false);

  const [date, setDate] = useState("");
  const [glass, setGlass] = useState("");
  const [goliPet, setGoliPet] = useState("");
  const [emptyCrate, setEmptyCrate] = useState("0");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const pressedOutsideRef = useRef(false);

  const captionId = useId();
  const monthId = useId();
  const openingId = useId();
  const dialogTitleId = useId();
  const dateId = useId();
  const glassId = useId();
  const goliPetId = useId();
  const emptyCrateId = useId();

  const loadReport = useCallback(async (month: string) => {
    setIsLoading(true);
    try {
      const data = await getBuyReport(month);
      setReport(data);
      setOpeningInput(String(data.openingCrateBalance));
    } catch {
      // Error toast handled by apiClient interceptor
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const today = new Date();
    setSelectedMonth((prev) => prev || today.toISOString().slice(0, 7));
    setDate((prev) => prev || today.toISOString().slice(0, 10));
  }, []);

  useEffect(() => {
    if (!selectedMonth) return;
    loadReport(selectedMonth);
  }, [selectedMonth, loadReport]);

  const openModal = () => {
    formRef.current?.reset();
    setDate(new Date().toISOString().slice(0, 10));
    setGlass("");
    setGoliPet("");
    setEmptyCrate("0");
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  const isPointerOutside = (
    e: React.PointerEvent<HTMLDialogElement>,
    dialog: HTMLDialogElement
  ) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };

  const handleSaveOpening = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(openingInput || 0);
    if (Number.isNaN(parsed)) return;
    setIsSavingOpening(true);
    try {
      await updateOpeningCrateBalance(parsed);
      toast.success("Opening crate balance updated");
      setIsEditingOpening(false);
      await loadReport(selectedMonth);
    } catch {
      // Error toast handled by apiClient interceptor
    } finally {
      setIsSavingOpening(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsedGlass = Number(glass || 0);
    const parsedGoliPet = Number(goliPet || 0);
    const parsedEmpty = Number(emptyCrate || 0);

    if (
      !date ||
      Number.isNaN(parsedGlass) ||
      Number.isNaN(parsedGoliPet) ||
      Number.isNaN(parsedEmpty) ||
      parsedGlass < 0 ||
      parsedGoliPet < 0 ||
      parsedEmpty < 0
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      await createBuyEntry({
        date,
        glass: parsedGlass,
        goliPet: parsedGoliPet,
        emptyCrate: parsedEmpty,
      });
      toast.success(`Buy entry added for ${date}`);
      closeModal();
      await loadReport(date.slice(0, 7));
      setSelectedMonth(date.slice(0, 7));
    } catch {
      // Error toast handled by apiClient interceptor
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteBuyEntry(id);
      toast.success("Buy entry deleted");
      await loadReport(selectedMonth);
    } catch {
      // Error toast handled by apiClient interceptor
    } finally {
      setDeletingId(null);
    }
  };

  const glassRate = report?.glassBuyPrice ?? 0;
  const golipetRate = report?.golipetBuyPrice ?? 0;
  const rows = report?.rows ?? [];
  const totals = report?.totals ?? {
    glass: 0,
    glassAmount: 0,
    goliPet: 0,
    golipetAmount: 0,
    totalCrate: 0,
    totalAmount: 0,
    emptyCrate: 0,
    balanceCrate: 0,
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
            Buy Report
          </h1>
          <p className="mt-1 text-xs font-medium text-[var(--foreground-muted)]">
            Glass Rate:{" "}
            <span className="font-bold text-[var(--foreground)]">
              {formatCurrency(glassRate)}
            </span>{" "}
            · Goli Pet Rate:{" "}
            <span className="font-bold text-[var(--foreground)]">
              {formatCurrency(golipetRate)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isEditingOpening ? (
            <form onSubmit={handleSaveOpening} className="flex items-center gap-1.5">
              <label
                htmlFor={openingId}
                className="text-xs font-semibold text-[var(--foreground-muted)] whitespace-nowrap"
              >
                Opening Crates:
              </label>
              <input
                id={openingId}
                type="number"
                step="1"
                autoFocus
                value={openingInput}
                onChange={(e) => setOpeningInput(e.target.value)}
                className="w-20 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2.5 py-2 text-xs font-semibold text-[var(--foreground)] outline-none focus:border-[var(--brand-crimson)]"
              />
              <button
                type="submit"
                disabled={isSavingOpening}
                className="rounded-xl bg-[var(--brand-crimson)] px-2.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--brand-crimson-hover)] disabled:opacity-60"
              >
                {isSavingOpening ? "..." : "Save"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpeningInput(String(report?.openingCrateBalance ?? 0));
                  setIsEditingOpening(false);
                }}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2.5 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--border-subtle)]"
              >
                Cancel
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-1.5">
              <span className="text-xs font-semibold text-[var(--foreground-muted)] whitespace-nowrap">
                Opening Crates:
              </span>
              <span className="text-xs font-bold tabular-nums text-[var(--foreground)]">
                {report?.openingCrateBalance ?? 0}
              </span>
              <button
                type="button"
                onClick={() => {
                  setOpeningInput(String(report?.openingCrateBalance ?? 0));
                  setIsEditingOpening(true);
                }}
                aria-label="Edit opening crates"
                title="Edit opening crates"
                className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded-lg text-[var(--foreground-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--brand-crimson)]"
              >
                <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <label htmlFor={monthId} className="sr-only">
            Select Month
          </label>
          <input
            id={monthId}
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-sm font-semibold text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
          />

          <button
            type="button"
            onClick={openModal}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--brand-crimson)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-crimson-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>Add Buy</span>
          </button>
        </div>
      </div>

      {/* Buy Report Table */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
        <div
          tabIndex={0}
          role="region"
          aria-labelledby={captionId}
          className="sale-table-wrapper w-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
        >
          <table className="sale-table w-full text-left text-sm">
            <caption id={captionId} className="sr-only">
              Monthly Buy Report
            </caption>
            <thead>
              <tr className="bg-[var(--surface-muted)] text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                <th scope="col" className="rounded-tl-xl px-4 py-3.5 whitespace-nowrap">
                  Date
                </th>
                <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                  Glass
                </th>
                <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                  Amount
                </th>
                <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                  Goli Pet
                </th>
                <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                  Amount
                </th>
                <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                  Total Crate
                </th>
                <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                  Total Amount
                </th>
                <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                  Empty Crate
                </th>
                <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                  Balance Crate
                </th>
                <th scope="col" className="rounded-tr-xl px-4 py-3.5 text-right whitespace-nowrap">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-8 text-center text-sm text-[var(--foreground-muted)]"
                  >
                    Loading buy report...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-8 text-center text-sm text-[var(--foreground-muted)]"
                  >
                    No buy entries for {selectedMonth}. Click &ldquo;Add Buy&rdquo; to record one.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[var(--surface-muted)]/50"
                  >
                    <td
                      data-label="Date"
                      className="px-4 py-3.5 whitespace-nowrap font-semibold tabular-nums text-[var(--foreground)]"
                    >
                      {row.date}
                    </td>
                    <td
                      data-label="Glass"
                      className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                    >
                      {row.glass}
                    </td>
                    <td
                      data-label="Glass Amount"
                      className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                    >
                      {formatCurrency(row.glassAmount)}
                    </td>
                    <td
                      data-label="Goli Pet"
                      className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                    >
                      {row.goliPet}
                    </td>
                    <td
                      data-label="Goli Pet Amount"
                      className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                    >
                      {formatCurrency(row.golipetAmount)}
                    </td>
                    <td
                      data-label="Total Crate"
                      className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--foreground)]"
                    >
                      {row.totalCrate}
                    </td>
                    <td
                      data-label="Total Amount"
                      className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--brand-crimson)]"
                    >
                      {formatCurrency(row.totalAmount)}
                    </td>
                    <td
                      data-label="Empty Crate"
                      className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                    >
                      {row.emptyCrate}
                    </td>
                    <td
                      data-label="Balance Crate"
                      className={`px-4 py-3.5 text-right font-bold tabular-nums ${
                        row.balanceCrate < 0
                          ? "text-red-600"
                          : "text-[var(--brand-gold)]"
                      }`}
                    >
                      {row.balanceCrate}
                    </td>
                    <td data-label="Action" className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={deletingId === row.id}
                        onClick={() => handleDelete(row.id)}
                        aria-label={`Delete entry for ${row.date}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--foreground-muted)] transition-colors hover:border-red-500 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-[var(--border-subtle)] bg-[var(--surface-muted)] font-bold text-[var(--foreground)]">
                  <td className="rounded-bl-xl px-4 py-3.5">Total</td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {totals.glass}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {formatCurrency(totals.glassAmount)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {totals.goliPet}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {formatCurrency(totals.golipetAmount)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {totals.totalCrate}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-[var(--brand-crimson)]">
                    {formatCurrency(totals.totalAmount)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {totals.emptyCrate}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-right tabular-nums ${
                      totals.balanceCrate < 0
                        ? "text-red-600"
                        : "text-[var(--brand-gold)]"
                    }`}
                  >
                    {totals.balanceCrate}
                  </td>
                  <td className="rounded-br-xl px-4 py-3.5" />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      {/* Add Buy Entry Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby={dialogTitleId}
        {...({ closedby: "any" } as Record<string, string>)}
        onPointerDown={(e) => {
          pressedOutsideRef.current = isPointerOutside(e, e.currentTarget);
        }}
        onPointerUp={(e) => {
          if (
            !("closedBy" in HTMLDialogElement.prototype) &&
            pressedOutsideRef.current &&
            isPointerOutside(e, e.currentTarget)
          ) {
            closeModal();
          }
          pressedOutsideRef.current = false;
        }}
        className="m-auto w-[min(92dvw,28rem)] rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-[var(--foreground)] shadow-[var(--shadow-elevated)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <h2 id={dialogTitleId} className="text-lg font-bold text-[var(--foreground)]">
            Add Buy Entry
          </h2>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close Add Buy form"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--foreground-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor={dateId}
              className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
            >
              Date
            </label>
            <input
              id={dateId}
              name="date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={glassId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Glass Crates
              </label>
              <input
                id={glassId}
                name="glass"
                type="number"
                min="0"
                step="1"
                required
                value={glass}
                onChange={(e) => setGlass(e.target.value)}
                placeholder="e.g. 83"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
              {glass !== "" && !Number.isNaN(Number(glass)) && (
                <p className="mt-1 text-[11px] text-[var(--foreground-muted)]">
                  {Number(glass)} × {formatCurrency(glassRate)} ={" "}
                  {formatCurrency(Number(glass) * glassRate)}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={goliPetId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Goli Pet Crates
              </label>
              <input
                id={goliPetId}
                name="goliPet"
                type="number"
                min="0"
                step="1"
                required
                value={goliPet}
                onChange={(e) => setGoliPet(e.target.value)}
                placeholder="e.g. 140"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
              {goliPet !== "" && !Number.isNaN(Number(goliPet)) && (
                <p className="mt-1 text-[11px] text-[var(--foreground-muted)]">
                  {Number(goliPet)} × {formatCurrency(golipetRate)} ={" "}
                  {formatCurrency(Number(goliPet) * golipetRate)}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor={emptyCrateId}
              className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
            >
              Empty Crate Returned
            </label>
            <input
              id={emptyCrateId}
              name="emptyCrate"
              type="number"
              min="0"
              step="1"
              required
              value={emptyCrate}
              onChange={(e) => setEmptyCrate(e.target.value)}
              placeholder="e.g. 28"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--border-subtle)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[var(--brand-crimson)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-crimson-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Saving..." : "Save Buy"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
