"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2, X } from "lucide-react";
import {
  createExpense,
  deleteExpense,
  ExpenseEntry,
  getExpenses,
} from "@/services/adminService";

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ExpensePage() {
  const [expenses, setExpenses] = useState<ExpenseEntry[]>([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [date, setDate] = useState("");
  const [generalExpenseAmount, setGeneralExpenseAmount] = useState("");
  const [sodaExpenseAmount, setSodaExpenseAmount] = useState("");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const pressedOutsideRef = useRef(false);

  const captionId = useId();
  const monthId = useId();
  const dialogTitleId = useId();
  const dateId = useId();
  const generalId = useId();
  const sodaId = useId();

  useEffect(() => {
    let active = true;
    const loadExpenses = async () => {
      setIsLoading(true);
      try {
        const monthToFetch =
          selectedMonth || new Date().toISOString().slice(0, 7);
        const data = await getExpenses(monthToFetch);
        if (!active) return;
        setExpenses(data);
        if (!selectedMonth) {
          setSelectedMonth(monthToFetch);
        }
      } catch {
        // Error toast handled by apiClient interceptor
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    loadExpenses();
    return () => {
      active = false;
    };
  }, [selectedMonth]);

  const openModal = () => {
    formRef.current?.reset();
    setDate(new Date().toISOString().slice(0, 10));
    setGeneralExpenseAmount("");
    setSodaExpenseAmount("");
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsedGeneral = Number(generalExpenseAmount || 0);
    const parsedSoda = Number(sodaExpenseAmount || 0);

    if (
      !date ||
      Number.isNaN(parsedGeneral) ||
      Number.isNaN(parsedSoda) ||
      parsedGeneral < 0 ||
      parsedSoda < 0
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createExpense({
        date,
        generalExpenseAmount: parsedGeneral,
        sodaExpenseAmount: parsedSoda,
      });
      const entryMonth = created.date.slice(0, 7);
      if (!selectedMonth || entryMonth === selectedMonth) {
        setExpenses((prev) => [created, ...prev]);
      }
      toast.success("Expense added");
      closeModal();
    } catch {
      // Error toast handled by apiClient interceptor
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (expense: ExpenseEntry) => {
    try {
      await deleteExpense(expense.id);
      setExpenses((prev) => prev.filter((item) => item.id !== expense.id));
      toast.success("Expense removed");
    } catch {
      // Error toast handled by apiClient interceptor
    }
  };

  const totals = expenses.reduce(
    (acc, item) => ({
      general: acc.general + item.generalExpenseAmount,
      soda: acc.soda + item.sodaExpenseAmount,
      total: acc.total + item.generalExpenseAmount + item.sodaExpenseAmount,
    }),
    { general: 0, soda: 0, total: 0 }
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
            Expense
          </h1>
          <p className="mt-1 text-xs font-medium text-[var(--foreground-muted)]">
            General: {formatCurrency(totals.general)} · Soda:{" "}
            {formatCurrency(totals.soda)} · Total:{" "}
            <span className="font-bold text-[var(--brand-crimson)]">
              {formatCurrency(totals.total)}
            </span>
          </p>
        </div>

        <div className="flex items-center justify-between gap-2.5 sm:justify-end">
          <div>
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

          <button
            type="button"
            onClick={openModal}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--brand-crimson)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-crimson-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Expense Table (Web) / Card Stack (Mobile) */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
        {isLoading ? (
          <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
            Loading expenses...
          </div>
        ) : expenses.length === 0 ? (
          <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
            No expenses recorded for {selectedMonth || "this month"}.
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
                Expense records for {selectedMonth}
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
                    General Expense Amount
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                    Soda Expense Amount
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                    Total
                  </th>
                  <th scope="col" className="rounded-tr-xl px-4 py-3.5 text-right whitespace-nowrap">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {expenses.map((expense, idx) => {
                  const rowTotal =
                    expense.generalExpenseAmount + expense.sodaExpenseAmount;
                  return (
                    <tr
                      key={expense.id}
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
                        className="px-4 py-3.5 whitespace-nowrap font-medium tabular-nums text-[var(--foreground)]"
                      >
                        {expense.date}
                      </td>
                      <td
                        data-label="General Expense Amount"
                        className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                      >
                        {formatCurrency(expense.generalExpenseAmount)}
                      </td>
                      <td
                        data-label="Soda Expense Amount"
                        className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]"
                      >
                        {formatCurrency(expense.sodaExpenseAmount)}
                      </td>
                      <td
                        data-label="Total"
                        className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--brand-crimson)]"
                      >
                        {formatCurrency(rowTotal)}
                      </td>
                      <td data-label="Action" className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(expense)}
                          aria-label={`Delete expense on ${expense.date}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--foreground-muted)] transition-colors hover:border-[var(--brand-crimson)] hover:text-[var(--brand-crimson)]"
                        >
                          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                        </button>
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
                  <td data-label="Date" className="px-4 py-3.5 text-[var(--foreground)]">
                    {expenses.length} {expenses.length === 1 ? "Entry" : "Entries"}
                  </td>
                  <td data-label="General Expense Amount" className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]">
                    {formatCurrency(totals.general)}
                  </td>
                  <td data-label="Soda Expense Amount" className="px-4 py-3.5 text-right tabular-nums text-[var(--foreground)]">
                    {formatCurrency(totals.soda)}
                  </td>
                  <td data-label="Total" className="px-4 py-3.5 text-right tabular-nums text-[var(--brand-crimson)]">
                    {formatCurrency(totals.total)}
                  </td>
                  <td data-label="Action" className="rounded-br-xl px-4 py-3.5" />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      {/* Add Expense Modal */}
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
        className="m-auto w-[min(92dvw,30rem)] rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-[var(--foreground)] shadow-[var(--shadow-elevated)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <h1 id={dialogTitleId} className="text-lg font-bold text-[var(--foreground)]">
            Add Expense
          </h1>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close Add Expense form"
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
            <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
              Please select a date.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={generalId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                General Expense Amount (₹)
              </label>
              <input
                id={generalId}
                name="generalExpenseAmount"
                type="number"
                min="0"
                step="0.01"
                autoFocus
                value={generalExpenseAmount}
                onChange={(e) => setGeneralExpenseAmount(e.target.value)}
                placeholder="e.g. 500"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
            </div>

            <div>
              <label
                htmlFor={sodaId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Soda Expense Amount (₹)
              </label>
              <input
                id={sodaId}
                name="sodaExpenseAmount"
                type="number"
                min="0"
                step="0.01"
                value={sodaExpenseAmount}
                onChange={(e) => setSodaExpenseAmount(e.target.value)}
                placeholder="e.g. 700"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
            </div>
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
              className="rounded-xl bg-[var(--brand-crimson)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-crimson-hover)] disabled:opacity-60"
            >
              {isSubmitting ? "Saving..." : "Save Expense"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
