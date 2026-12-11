"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, Plus, X } from "lucide-react";
import { BuyPrice, getBuyPrice } from "@/services/adminService";
import { createSale, getSales, SaleEntry } from "@/services/salesService";
import { getShops, Shop } from "@/services/shopsService";

const PAGE_SIZE = 10;

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function SalesPage() {
  const [entries, setEntries] = useState<SaleEntry[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [buyPrice, setBuyPrice] = useState<BuyPrice | null>(null);
  const [filterDate, setFilterDate] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [date, setDate] = useState("");
  const [shopName, setShopName] = useState("");
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [glass, setGlass] = useState("");
  const [goliPet, setGoliPet] = useState("");
  const [saleAmount, setSaleAmount] = useState("");
  const [discountAmount, setDiscountAmount] = useState("0");
  const [receivedAmount, setReceivedAmount] = useState("");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const shopContainerRef = useRef<HTMLDivElement>(null);
  const tableWrapperRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingMoreRef = useRef(false);
  const pressedOutsideRef = useRef(false);

  const captionId = useId();
  const filterDateId = useId();
  const dialogTitleId = useId();
  const dateId = useId();
  const shopNameId = useId();
  const glassId = useId();
  const goliPetId = useId();
  const saleAmountId = useId();
  const discountAmountId = useId();
  const receivedAmountId = useId();

  useEffect(() => {
    let active = true;
    const loadShopsList = async () => {
      try {
        const [shopsData, buyPriceData] = await Promise.all([
          getShops(),
          getBuyPrice(),
        ]);
        if (active) {
          setShops(shopsData);
          setBuyPrice(buyPriceData);
        }
      } catch {
        // Error toast handled by apiClient interceptor
      }
    };
    loadShopsList();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadSales = async () => {
      setIsLoading(true);
      try {
        const salesData = await getSales({
          skip: 0,
          limit: PAGE_SIZE,
          date: filterDate || undefined,
        });
        if (active) {
          setEntries(salesData);
          setHasMore(salesData.length === PAGE_SIZE);
        }
      } catch {
        // Error toast handled by apiClient interceptor
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    loadSales();
    return () => {
      active = false;
    };
  }, [filterDate]);

  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || !hasMore || isLoading) return;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);
    try {
      const nextBatch = await getSales({
        skip: entries.length,
        limit: PAGE_SIZE,
        date: filterDate || undefined,
      });
      setEntries((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const unique = nextBatch.filter((item) => !seen.has(item.id));
        return [...prev, ...unique];
      });
      setHasMore(nextBatch.length === PAGE_SIZE);
    } catch {
      // Error toast handled by apiClient interceptor
    } finally {
      loadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [entries.length, filterDate, hasMore, isLoading]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || isLoading) return;

    const handleIntersect = (observerEntries: IntersectionObserverEntry[]) => {
      if (observerEntries.some((entry) => entry.isIntersecting)) {
        loadMore();
      }
    };

    const viewportObserver = new IntersectionObserver(handleIntersect, {
      root: null,
      rootMargin: "120px",
    });
    viewportObserver.observe(sentinel);

    let containerObserver: IntersectionObserver | null = null;
    if (tableWrapperRef.current) {
      containerObserver = new IntersectionObserver(handleIntersect, {
        root: tableWrapperRef.current,
        rootMargin: "120px",
      });
      containerObserver.observe(sentinel);
    }

    return () => {
      viewportObserver.disconnect();
      containerObserver?.disconnect();
    };
  }, [hasMore, isLoading, loadMore]);

  // Close shop dropdown when clicking outside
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
    if (!query) {
      return shops;
    }
    return shops.filter(
      (shop) =>
        shop.shopName.toLowerCase().includes(query) ||
        shop.location.toLowerCase().includes(query)
    );
  }, [shops, shopName]);

  const recalculateSaleAmount = (
    shop: Shop | null,
    glassVal: string,
    goliPetVal: string
  ) => {
    if (!shop) return;
    const g = Number(glassVal || 0);
    const gp = Number(goliPetVal || 0);
    if (!Number.isNaN(g) && !Number.isNaN(gp)) {
      const total = g * shop.glassRate + gp * shop.golipetRate;
      const computedSale =
        glassVal === "" && goliPetVal === ""
          ? ""
          : String(Number(total.toFixed(2)));
      setSaleAmount(computedSale);
    }
  };

  const handleSelectShop = (shop: Shop) => {
    setSelectedShop(shop);
    setShopName(shop.shopName);
    setIsShopDropdownOpen(false);
    recalculateSaleAmount(shop, glass, goliPet);
  };

  const handleShopNameChange = (value: string) => {
    setShopName(value);
    const exactMatch =
      shops.find(
        (s) => s.shopName.toLowerCase() === value.trim().toLowerCase()
      ) || null;
    setSelectedShop(exactMatch);
    setIsShopDropdownOpen(value.trim().length >= 3);

    if (exactMatch) {
      recalculateSaleAmount(exactMatch, glass, goliPet);
    }
  };

  const handleGlassChange = (value: string) => {
    setGlass(value);
    recalculateSaleAmount(selectedShop, value, goliPet);
  };

  const handleGoliPetChange = (value: string) => {
    setGoliPet(value);
    recalculateSaleAmount(selectedShop, glass, value);
  };

  const handleSaleAmountChange = (value: string) => {
    setSaleAmount(value);
  };

  const handleDiscountChange = (value: string) => {
    setDiscountAmount(value);
  };

  const openModal = () => {
    formRef.current?.reset();
    setDate(new Date().toISOString().slice(0, 10));
    setShopName("");
    setSelectedShop(null);
    setIsShopDropdownOpen(false);
    setGlass("");
    setGoliPet("");
    setSaleAmount("");
    setDiscountAmount("0");
    setReceivedAmount("");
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
    const parsedGlass = Number(glass || 0);
    const parsedGoliPet = Number(goliPet || 0);
    const parsedSale = Number(saleAmount || 0);
    const parsedDiscount = Number(discountAmount || 0);
    const parsedReceived = Number(receivedAmount || 0);

    if (
      !date ||
      !trimmedShop ||
      Number.isNaN(parsedGlass) ||
      Number.isNaN(parsedGoliPet) ||
      Number.isNaN(parsedSale) ||
      Number.isNaN(parsedDiscount) ||
      Number.isNaN(parsedReceived) ||
      parsedGlass < 0 ||
      parsedGoliPet < 0 ||
      parsedSale < 0 ||
      parsedDiscount < 0 ||
      parsedReceived < 0
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      const newEntry = await createSale({
        date,
        shopId: selectedShop?.id ?? null,
        shopName: trimmedShop,
        glass: parsedGlass,
        goliPet: parsedGoliPet,
        saleAmount: parsedSale,
        discountAmount: parsedDiscount,
        receivedAmount: parsedReceived,
      });

      if (!filterDate || newEntry.date === filterDate) {
        setEntries((prev) => [newEntry, ...prev]);
      }
      toast.success(`Sale entry added for ${newEntry.shopName}`);
      closeModal();
    } catch {
      // Error toast handled by apiClient interceptor
    } finally {
      setIsSubmitting(false);
    }
  };

  const summary = useMemo(() => {
    const uniqueShops = new Set<string>();
    let totalGlass = 0;
    let totalGoliPet = 0;
    let totalSale = 0;

    for (const entry of entries) {
      uniqueShops.add(entry.shopId || entry.shopName.trim().toLowerCase());
      totalGlass += entry.glass;
      totalGoliPet += entry.goliPet;
      totalSale += Math.max(0, entry.saleAmount - (entry.discountAmount || 0));
    }

    const buyCost =
      totalGlass * (buyPrice?.glassBuyPrice ?? 0) +
      totalGoliPet * (buyPrice?.golipetBuyPrice ?? 0);
    const totalProfit = Number((totalSale - buyCost).toFixed(2));

    return {
      shopCount: uniqueShops.size,
      totalGlass,
      totalGoliPet,
      totalSale,
      totalProfit,
    };
  }, [entries, buyPrice]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
            Sale Entry
          </h1>
          {filterDate && !isLoading && (
            <p className="mt-1 text-xs font-medium text-[var(--foreground-muted)]">
              {filterDate}:{" "}
              <span className="font-bold text-[var(--foreground)]">
                {summary.shopCount} {summary.shopCount === 1 ? "shop" : "shops"}
              </span>{" "}
              delivered · Glass: {summary.totalGlass} · Goli Pet:{" "}
              {summary.totalGoliPet} · Sale:{" "}
              <span className="font-bold text-[var(--brand-crimson)]">
                {formatCurrency(summary.totalSale)}
              </span>
              {buyPrice && (
                <>
                  {" · "}Profit:{" "}
                  <span
                    className={`font-bold ${
                      summary.totalProfit >= 0
                        ? "text-emerald-600"
                        : "text-red-600"
                    }`}
                  >
                    {formatCurrency(summary.totalProfit)}
                  </span>
                </>
              )}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
          <div className="flex items-center gap-1.5">
            <label htmlFor={filterDateId} className="sr-only">
              Filter by date
            </label>
            <input
              id={filterDateId}
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)] sm:text-sm"
            />
            {filterDate && (
              <button
                type="button"
                onClick={() => setFilterDate("")}
                aria-label="Clear date filter"
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2.5 text-xs font-semibold text-[var(--foreground-muted)] transition-colors hover:border-[var(--brand-crimson)] hover:text-[var(--brand-crimson)]"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
                <span>All</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openModal}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--brand-crimson)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-crimson-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>Add Sale</span>
          </button>
        </div>
      </div>

      {/* Sale Entry Table */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
        <div
          ref={tableWrapperRef}
          tabIndex={0}
          role="region"
          aria-labelledby={captionId}
          className="sale-table-wrapper w-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
        >
          <table className="sale-table w-full text-left text-sm">
            <caption id={captionId} className="sr-only">
              Sale Entry records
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
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-sm text-[var(--foreground-muted)]"
                  >
                    Loading sale entries...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-sm text-[var(--foreground-muted)]"
                  >
                    No sale entries yet. Click &ldquo;Add Sale&rdquo; to record one.
                  </td>
                </tr>
              ) : (
                entries.map((entry, idx) => (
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
                ))
              )}
            </tbody>
          </table>

          {!isLoading && (hasMore || isLoadingMore) && (
            <div
              ref={sentinelRef}
              className="py-4 text-center text-xs font-semibold text-[var(--foreground-muted)]"
            >
              {isLoadingMore ? "Loading more entries..." : "Scroll to load more"}
            </div>
          )}
        </div>
      </section>

      {/* Add Sale Modal */}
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
          <div>
            <h1 id={dialogTitleId} className="text-lg font-bold text-[var(--foreground)]">
              Add Sale Entry
            </h1>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close Add Sale form"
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
                  role="combobox"
                  aria-expanded={isShopDropdownOpen}
                  aria-autocomplete="list"
                  value={shopName}
                  onChange={(e) => handleShopNameChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setIsShopDropdownOpen(false);
                    }
                  }}
                  placeholder="Type 3+ letters or select..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] py-2.5 pl-3.5 pr-9 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
                />
                <button
                  type="button"
                  onClick={() => setIsShopDropdownOpen((prev) => !prev)}
                  aria-label="Toggle shop list"
                  className="absolute inset-y-0 right-0 flex items-center px-2.5 text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                >
                  <ChevronDown aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              {isShopDropdownOpen && (
                <ul
                  role="listbox"
                  className="absolute z-30 mt-1.5 max-h-52 w-full overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] py-1 shadow-lg"
                >
                  {filteredShops.length === 0 ? (
                    <li className="px-3.5 py-2.5 text-xs text-[var(--foreground-muted)]">
                      No matching shops found
                    </li>
                  ) : (
                    filteredShops.map((shop) => (
                      <li key={shop.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectShop(shop)}
                          className="flex w-full flex-col px-3.5 py-2 text-left transition-colors hover:bg-[var(--surface-muted)]"
                        >
                          <span className="text-sm font-semibold text-[var(--foreground)]">
                            {shop.shopName}
                          </span>
                          <span className="text-[11px] text-[var(--foreground-muted)]">
                            Glass {formatCurrency(shop.glassRate)} · Golipet{" "}
                            {formatCurrency(shop.golipetRate)}
                          </span>
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              )}

              {selectedShop && (
                <p className="mt-1 text-[11px] font-medium text-[var(--foreground-muted)]">
                  Rates: Glass {formatCurrency(selectedShop.glassRate)} · Golipet{" "}
                  {formatCurrency(selectedShop.golipetRate)}
                </p>
              )}
              <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                Please enter a shop name.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={glassId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Glass
              </label>
              <input
                id={glassId}
                name="glass"
                type="number"
                min="0"
                step="1"
                value={glass}
                onChange={(e) => handleGlassChange(e.target.value)}
                placeholder="e.g. 3"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
              {selectedShop && glass !== "" && !Number.isNaN(Number(glass)) && (
                <p className="mt-1 text-[11px] text-[var(--foreground-muted)]">
                  {Number(glass)} × {formatCurrency(selectedShop.glassRate)} ={" "}
                  {formatCurrency(Number(glass) * selectedShop.glassRate)}
                </p>
              )}
              <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                Enter Glass count.
              </span>
            </div>

            <div>
              <label
                htmlFor={goliPetId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Goli Pet
              </label>
              <input
                id={goliPetId}
                name="goliPet"
                type="number"
                min="0"
                step="1"
                value={goliPet}
                onChange={(e) => handleGoliPetChange(e.target.value)}
                placeholder="e.g. 2"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
              {selectedShop && goliPet !== "" && !Number.isNaN(Number(goliPet)) && (
                <p className="mt-1 text-[11px] text-[var(--foreground-muted)]">
                  {Number(goliPet)} × {formatCurrency(selectedShop.golipetRate)} ={" "}
                  {formatCurrency(Number(goliPet) * selectedShop.golipetRate)}
                </p>
              )}
              <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                Enter Goli Pet count.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={saleAmountId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Sale Amount (₹)
              </label>
              <input
                id={saleAmountId}
                name="saleAmount"
                type="number"
                min="0"
                step="0.01"
                value={saleAmount}
                onChange={(e) => handleSaleAmountChange(e.target.value)}
                placeholder="e.g. 1440"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
              <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                Enter Sale Amount.
              </span>
            </div>

            <div>
              <label
                htmlFor={discountAmountId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Discount Amount (₹)
              </label>
              <input
                id={discountAmountId}
                name="discountAmount"
                type="number"
                min="0"
                step="0.01"
                value={discountAmount}
                onChange={(e) => handleDiscountChange(e.target.value)}
                placeholder="e.g. 0"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
              <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                Enter Discount Amount.
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor={receivedAmountId}
              className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
            >
              Received Amount (₹)
            </label>
            <input
              id={receivedAmountId}
              name="receivedAmount"
              type="number"
              min="0"
              step="0.01"
              value={receivedAmount}
              onChange={(e) => setReceivedAmount(e.target.value)}
              placeholder="e.g. 0"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
            />
            <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
              Enter Received Amount.
            </span>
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
              {isSubmitting ? "Saving..." : "Save Sale"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
