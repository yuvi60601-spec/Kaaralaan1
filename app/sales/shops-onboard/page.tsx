"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ExternalLink,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Store,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  createShop,
  deleteShop,
  getShops,
  Shop,
  updateShop,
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

export default function ShopsOnboardPage() {
  const router = useRouter();
  const [shops, setShops] = useState<Shop[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingShopId, setEditingShopId] = useState<string | null>(null);
  const [deletingShopId, setDeletingShopId] = useState<string | null>(null);
  const [shopToDelete, setShopToDelete] = useState<Shop | null>(null);
  const searchInputId = useId();

  useEffect(() => {
    let active = true;
    const loadShops = async () => {
      try {
        const data = await getShops();
        if (active) {
          setShops(data);
        }
      } catch {
        // Error toast handled by apiClient interceptor
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    loadShops();
    return () => {
      active = false;
    };
  }, []);
  const [shopName, setShopName] = useState("");
  const [glassRate, setGlassRate] = useState("");
  const [golipetRate, setGolipetRate] = useState("");
  const [location, setLocation] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [pendingBalance, setPendingBalance] = useState("0");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const pressedOutsideRef = useRef(false);

  const titleId = useId();
  const deleteTitleId = useId();
  const shopNameId = useId();
  const glassRateId = useId();
  const golipetRateId = useId();
  const locationId = useId();
  const contactPersonId = useId();
  const mobileNumberId = useId();
  const pendingBalanceId = useId();

  const filteredShops = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = !query
      ? [...shops]
      : shops.filter(
          (shop) =>
            shop.shopName.toLowerCase().includes(query) ||
            shop.location.toLowerCase().includes(query) ||
            (shop.contactPerson || "").toLowerCase().includes(query) ||
            (shop.mobileNumber || "").toLowerCase().includes(query)
        );
    list.sort((a, b) =>
      a.shopName.localeCompare(b.shopName, undefined, { sensitivity: "base" })
    );
    return list;
  }, [shops, searchQuery]);

  const openModal = () => {
    formRef.current?.reset();
    setEditingShopId(null);
    setShopName("");
    setGlassRate("");
    setGolipetRate("");
    setLocation("");
    setContactPerson("");
    setMobileNumber("");
    setPendingBalance("0");
    dialogRef.current?.showModal();
  };

  const openEditModal = (shop: Shop) => {
    formRef.current?.reset();
    setEditingShopId(shop.id);
    setShopName(shop.shopName);
    setGlassRate(String(shop.glassRate));
    setGolipetRate(String(shop.golipetRate));
    setLocation(shop.location);
    setContactPerson(shop.contactPerson || "");
    setMobileNumber(shop.mobileNumber || "");
    setPendingBalance(String(shop.pendingBalance ?? 0));
    dialogRef.current?.showModal();
  };

  const closeModal = () => {
    setEditingShopId(null);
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

  const openDeleteModal = (shop: Shop) => {
    setShopToDelete(shop);
    deleteDialogRef.current?.showModal();
  };

  const closeDeleteModal = () => {
    setShopToDelete(null);
    deleteDialogRef.current?.close();
  };

  const confirmDeleteShop = async () => {
    if (!shopToDelete) return;
    const target = shopToDelete;
    setDeletingShopId(target.id);
    try {
      await deleteShop(target.id);
      setShops((prev) => prev.filter((item) => item.id !== target.id));
      toast.success(`${target.shopName} deleted`);
      closeDeleteModal();
    } catch {
      // Error toast handled by apiClient interceptor
    } finally {
      setDeletingShopId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = shopName.trim();
    const trimmedLocation = location.trim();
    const parsedGlass = Number(glassRate);
    const parsedGolipet = Number(golipetRate);
    const parsedPending = Number(pendingBalance || 0);

    if (
      !trimmedName ||
      !trimmedLocation ||
      Number.isNaN(parsedGlass) ||
      Number.isNaN(parsedGolipet) ||
      Number.isNaN(parsedPending) ||
      parsedGlass < 0 ||
      parsedGolipet < 0 ||
      parsedPending < 0
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        shopName: trimmedName,
        glassRate: parsedGlass,
        golipetRate: parsedGolipet,
        location: trimmedLocation,
        contactPerson: contactPerson.trim(),
        mobileNumber: mobileNumber.trim(),
        pendingBalance: parsedPending,
      };

      if (editingShopId) {
        const updated = await updateShop(editingShopId, payload);
        setShops((prev) =>
          prev.map((shop) => (shop.id === editingShopId ? updated : shop))
        );
        toast.success(`${trimmedName} updated`);
      } else {
        const newShop = await createShop(payload);
        setShops((prev) => [newShop, ...prev]);
        toast.success(`${trimmedName} onboarded`);
      }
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
      <div className="flex items-center justify-between gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 sm:px-6">
        <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
          Shops
        </h1>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--brand-crimson)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-crimson-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          <span>Onboard</span>
        </button>
      </div>

      {/* 4 Cards per Row Grid */}
      <section aria-label="Onboarded shops list" className="space-y-4">
        <div className="flex flex-col justify-between gap-3 px-1 sm:flex-row sm:items-center">
          <p className="text-sm font-semibold text-[var(--foreground-muted)]">
            {isLoading ? (
              "Loading onboarded shops..."
            ) : (
              <>
                Showing{" "}
                <span className="font-bold text-[var(--foreground)]">
                  {filteredShops.length}
                </span>{" "}
                {searchQuery.trim() ? `of ${shops.length} ` : ""}
                onboarded {filteredShops.length === 1 ? "shop" : "shops"}
              </>
            )}
          </p>

          <div className="relative w-full sm:w-72">
            <label htmlFor={searchInputId} className="sr-only">
              Search shops
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground-muted)]"
            />
            <input
              id={searchInputId}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shop name or location..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] py-2 pr-8 pl-9 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {!isLoading && filteredShops.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-8 text-center text-sm font-medium text-[var(--foreground-muted)]">
            {searchQuery.trim()
              ? `No shops found matching "${searchQuery.trim()}".`
              : "No shops onboarded yet."}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredShops.map((shop) => (
            <article
              key={shop.id}
              onClick={() => router.push(`/sales/shops-onboard/${shop.id}`)}
              className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 transition-all hover:border-[var(--brand-crimson)]/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]">
                    <Store aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <a
                    href={getMapHref(shop.location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={shop.location}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-full border border-transparent bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-semibold text-[var(--foreground-muted)] transition-colors hover:border-[var(--brand-crimson)] hover:text-[var(--brand-crimson)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
                  >
                    <MapPin aria-hidden="true" className="h-3 w-3 shrink-0 text-[var(--brand-gold)]" />
                    <span className="max-w-[8rem] truncate underline-offset-2 hover:underline">
                      {getLocationLabel(shop.location)}
                    </span>
                    <ExternalLink aria-hidden="true" className="h-2.5 w-2.5 shrink-0 opacity-75" />
                  </a>
                </div>

                <div className="mt-3.5 flex items-start justify-between gap-2">
                  <h2 className="text-base font-bold leading-snug text-[var(--foreground)]">
                    <Link
                      href={`/sales/shops-onboard/${shop.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="hover:text-[var(--brand-crimson)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
                    >
                      {shop.shopName}
                    </Link>
                  </h2>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(shop);
                      }}
                      aria-label={`Edit ${shop.shopName}`}
                      title={`Edit ${shop.shopName}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--foreground-muted)] transition-colors hover:border-[var(--brand-crimson)] hover:text-[var(--brand-crimson)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
                    >
                      <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingShopId === shop.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        openDeleteModal(shop);
                      }}
                      aria-label={`Delete ${shop.shopName}`}
                      title={`Delete ${shop.shopName}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--foreground-muted)] transition-colors hover:border-red-500 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {(shop.contactPerson || shop.mobileNumber) && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--foreground-muted)]">
                    {shop.contactPerson && (
                      <span className="inline-flex items-center gap-1">
                        <User aria-hidden="true" className="h-3 w-3 text-[var(--brand-gold)]" />
                        <span>{shop.contactPerson}</span>
                      </span>
                    )}
                    {shop.mobileNumber && (
                      <a
                        href={`tel:${shop.mobileNumber}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-medium hover:text-[var(--brand-crimson)]"
                      >
                        <Phone aria-hidden="true" className="h-3 w-3 text-[var(--brand-crimson)]" />
                        <span>{shop.mobileNumber}</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] pt-3.5">
                <div className="rounded-xl bg-[var(--surface-muted)] px-3 py-2">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--foreground-muted)]">
                    Glass Rate
                  </span>
                  <span className="mt-0.5 block text-sm font-bold text-[var(--foreground)]">
                    ₹{shop.glassRate}
                  </span>
                </div>
                <div className="rounded-xl bg-[var(--brand-gold-soft)] px-3 py-2">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--brand-gold)]">
                    Golipet Rate
                  </span>
                  <span className="mt-0.5 block text-sm font-bold text-[var(--foreground)]">
                    ₹{shop.golipetRate}
                  </span>
                </div>
              </div>
              {(shop.currentPendingBalance ?? shop.pendingBalance ?? 0) > 0 && (
                <div className="mt-2.5 flex items-center justify-between rounded-xl bg-red-500/10 px-3 py-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-red-700">
                    Pending Balance
                  </span>
                  <span className="text-sm font-bold text-red-700">
                    ₹{shop.currentPendingBalance ?? shop.pendingBalance}
                  </span>
                </div>
              )}
            </article>
            ))}
          </div>
        )}
      </section>

      {/* Native Modal Dialog for Shop Onboard Form */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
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
          <div>
            <h1 id={titleId} className="text-lg font-bold text-[var(--foreground)]">
              {editingShopId ? "Edit Shop" : "Shops"}
            </h1>
            <p className="mt-0.5 text-xs text-[var(--foreground-muted)]">
              {editingShopId
                ? "Update shop details and Glass / Golipet bottle rates."
                : "Add a new shop with its Glass and Golipet bottle rates."}
            </p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close Shop Onboard form"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--foreground-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor={shopNameId}
              className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
            >
              Shop Name
            </label>
            <input
              id={shopNameId}
              name="shopName"
              type="text"
              required
              autoFocus
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="e.g. Sri Murugan Cool Bar"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
            />
            <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
              Please enter a shop name.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={glassRateId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Glass Rate (₹)
              </label>
              <input
                id={glassRateId}
                name="glassRate"
                type="number"
                min="0"
                step="0.01"
                required
                value={glassRate}
                onChange={(e) => setGlassRate(e.target.value)}
                placeholder="e.g. 20"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
              <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                Enter a valid Glass rate.
              </span>
            </div>

            <div>
              <label
                htmlFor={golipetRateId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Golipet Rate (₹)
              </label>
              <input
                id={golipetRateId}
                name="golipetRate"
                type="number"
                min="0"
                step="0.01"
                required
                value={golipetRate}
                onChange={(e) => setGolipetRate(e.target.value)}
                placeholder="e.g. 18"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
              <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                Enter a valid Golipet rate.
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor={locationId}
              className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
            >
              Location (Map Link or Address)
            </label>
            <input
              id={locationId}
              name="location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Paste exact map link (https://maps.app.goo.gl/...) or address"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
            />
            <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
              Please enter a map link or shop location.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={contactPersonId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Contact Person
              </label>
              <input
                id={contactPersonId}
                name="contactPerson"
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="e.g. Murugan"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
            </div>

            <div>
              <label
                htmlFor={mobileNumberId}
                className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
              >
                Mobile Number
              </label>
              <input
                id={mobileNumberId}
                name="mobileNumber"
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="e.g. 9876543210"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={pendingBalanceId}
              className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
            >
              Pending Balance (₹)
            </label>
            <input
              id={pendingBalanceId}
              name="pendingBalance"
              type="number"
              min="0"
              step="0.01"
              value={pendingBalance}
              onChange={(e) => setPendingBalance(e.target.value)}
              placeholder="e.g. 0"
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
              {isSubmitting
                ? "Saving..."
                : editingShopId
                  ? "Update Shop"
                  : "Save Shop"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Delete Confirmation Modal */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby={deleteTitleId}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            closeDeleteModal();
          }
        }}
        className="m-auto w-[min(92dvw,26rem)] rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 text-[var(--foreground)] shadow-[var(--shadow-elevated)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-600">
              <Trash2 aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2 id={deleteTitleId} className="text-base font-bold text-[var(--foreground)]">
                Delete Shop
              </h2>
              <p className="text-xs text-[var(--foreground-muted)]">
                This action cannot be undone.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDeleteModal}
            aria-label="Close delete confirmation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--foreground-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-[var(--foreground-muted)]">
          Are you sure you want to delete{" "}
          <span className="font-bold text-[var(--foreground)]">
            {shopToDelete?.shopName}
          </span>
          ?
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={closeDeleteModal}
            disabled={Boolean(deletingShopId)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--border-subtle)] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDeleteShop}
            disabled={Boolean(deletingShopId)}
            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deletingShopId ? "Deleting..." : "Delete"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
