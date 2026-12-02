"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, Plus, X } from "lucide-react";
import {
  createPayment,
  getPayments,
  getShopPendingBalance,
  PaymentEntry,
  ShopPendingBalance,
} from "@/services/paymentsService";
import { getShops, Shop } from "@/services/shopsService";

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentEntry[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [date, setDate] = useState("");
  const [shopName, setShopName] = useState("");
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [pendingInfo, setPendingInfo] = useState<ShopPendingBalance | null>(
    null
  );
  const [isLoadingPending, setIsLoadingPending] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const shopContainerRef = useRef<HTMLDivElement>(null);
  const pressedOutsideRef = useRef(false);

  const captionId = useId();
  const monthId = useId();
  const dialogTitleId = useId();
  const dateId = useId();
  const shopNameId = useId();
  const amountId = useId();
  const noteId = useId();

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setIsLoading(true);
      try {
        const monthToFetch =
          selectedMonth || new Date().toISOString().slice(0, 7);
        const [paymentsData, shopsData] = await Promise.all([
          getPayments(monthToFetch),
          getShops(),
        ]);
        if (!active) return;
        setPayments(paymentsData);
        setShops(shopsData);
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
    loadData();
    return () => {
      active = false;
    };
  }, [selectedMonth]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        shopContainerRef.current &&
        !shopContainerRef.current.contains(event.target as Node)
      ) {
        setIsShopDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredShops = useMemo(() => {
    const query = shopName.trim().toLowerCase();
    if (!query) return shops;
    return shops.filter(
      (shop) =>
        shop.shopName.toLowerCase().includes(query) ||
        shop.location.toLowerCase().includes(query)
    );
  }, [shops, shopName]);

  const fetchPendingForShop = async (shop: Shop | null) => {
    if (!shop) {
      setPendingInfo(null);
      return;
    }
    setIsLoadingPending(true);
    try {
      const data = await getShopPendingBalance(shop.id);
      setPendingInfo(data);
    } catch {
      setPendingInfo(null);
    } finally {
      setIsLoadingPending(false);
    }
  };

  const handleSelectShop = (shop: Shop) => {
    setSelectedShop(shop);
    setShopName(shop.shopName);
    setIsShopDropdownOpen(false);
    fetchPendingForShop(shop);
  };

  const handleShopNameChange = (value: string) => {
    setShopName(value);
    const exactMatch =
      shops.find(
        (s) => s.shopName.toLowerCase() === value.trim().toLowerCase()
      ) || null;
    setSelectedShop(exactMatch);
    setIsShopDropdownOpen(value.trim().length >= 1);
    fetchPendingForShop(exactMatch);
  };

  const openModal = () => {
    formRef.current?.reset();
    setDate(new Date().toISOString().slice(0, 10));
    setShopName("");
    setSelectedShop(null);
    setPendingInfo(null);
    setIsShopDropdownOpen(false);
    setAmount("");
    setNote("");
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    setIsShopDropdownOpen(false);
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
    const trimmedShop = shopName.trim();
    const parsedAmount = Number(amount);

    if (!date || !trimmedShop || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createPayment({
        date,
        shopId: selectedShop?.id ?? null,
        shopName: selectedShop?.shopName ?? trimmedShop,
        amount: parsedAmount,
        note: note.trim(),
      });

      const entryMonth = created.date.slice(0, 7);
      if (!selectedMonth || entryMonth === selectedMonth) {
        setPayments((prev) => [created, ...prev]);
      }
      toast.success(`Payment recorded for ${created.shopName}`);
      closeModal();
    } catch {
      // Error toast handled by apiClient interceptor
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
          Payment Entry
        </h1>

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
            <span>Add Payment</span>
          </button>
        </div>
      </div>

      {/* Payment Entries Table */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
        {isLoading ? (
          <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
            Loading payment entries...
          </div>
        ) : payments.length === 0 ? (
          <div className="py-10 text-center text-sm font-medium text-[var(--foreground-muted)]">
            No payments recorded for {selectedMonth || "this month"}.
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
                Payment Entry records for {selectedMonth}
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
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                    Note
                  </th>
                  <th scope="col" className="rounded-tr-xl px-4 py-3.5 text-right whitespace-nowrap">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {payments.map((payment, idx) => (
                  <tr
                    key={payment.id}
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
                      {payment.date}
                    </td>
                    <td
                      data-label="Shop Name"
                      className="px-4 py-3.5 font-semibold text-[var(--foreground)]"
                    >
                      {payment.shopName}
                    </td>
                    <td
                      data-label="Note"
                      className="px-4 py-3.5 text-[var(--foreground-muted)]"
                    >
                      {payment.note || "—"}
                    </td>
                    <td
                      data-label="Amount"
                      className="px-4 py-3.5 text-right font-semibold tabular-nums text-[var(--brand-gold)]"
                    >
                      {formatCurrency(payment.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add Payment Modal */}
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
        className="m-auto w-[min(92dvw,32rem)] overflow-visible rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-[var(--foreground)] shadow-[var(--shadow-elevated)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <h1 id={dialogTitleId} className="text-lg font-bold text-[var(--foreground)]">
            Add Payment Entry
          </h1>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close Add Payment form"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--foreground-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

            <div ref={shopContainerRef} className="relative">
              <label
                htmlFor={shopNameId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Shop Name
              </label>
              <div className="relative mt-1.5">
                <input
                  id={shopNameId}
                  name="shopName"
                  type="text"
                  required
                  autoFocus
                  autoComplete="off"
                  value={shopName}
                  onFocus={() => setIsShopDropdownOpen(true)}
                  onChange={(e) => handleShopNameChange(e.target.value)}
                  placeholder="Select or type shop name"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] py-2.5 pr-9 pl-3.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
                />
                <button
                  type="button"
                  aria-label="Toggle shop list"
                  onClick={() => setIsShopDropdownOpen((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                >
                  <ChevronDown aria-hidden="true" className="h-4 w-4" />
                </button>

                {isShopDropdownOpen && filteredShops.length > 0 && (
                  <ul className="absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-1 shadow-[var(--shadow-elevated)]">
                    {filteredShops.map((shop) => (
                      <li key={shop.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectShop(shop)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--surface-muted)]"
                        >
                          <span className="font-semibold text-[var(--foreground)]">
                            {shop.shopName}
                          </span>
                          <span className="text-xs text-[var(--foreground-muted)]">
                            {shop.location}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                Please select or enter a shop name.
              </span>
            </div>
          </div>

          {/* Pending Payment Banner */}
          {selectedShop && (
            <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                  Pending Payment
                </p>
                <p className="text-xs text-[var(--foreground-muted)]">
                  {pendingInfo
                    ? `Total Cost ${formatCurrency(pendingInfo.totalCost)} · Received ${formatCurrency(pendingInfo.totalReceived)}`
                    : "Checking balance..."}
                </p>
              </div>
              <span className="text-base font-bold tabular-nums text-[var(--brand-crimson)]">
                {isLoadingPending
                  ? "..."
                  : pendingInfo
                    ? formatCurrency(pendingInfo.pendingBalance)
                    : "₹0"}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={amountId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Payment Amount (₹)
              </label>
              <input
                id={amountId}
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 500"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
              <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                Enter a valid payment amount.
              </span>
            </div>

            <div>
              <label
                htmlFor={noteId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Note (Optional)
              </label>
              <input
                id={noteId}
                name="note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Cash / UPI"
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
              {isSubmitting ? "Saving..." : "Save Payment"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
