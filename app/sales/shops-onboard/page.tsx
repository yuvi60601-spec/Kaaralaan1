"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  Store,
  X,
} from "lucide-react";
import {
  createShop,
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

const INITIAL_SHOPS: Shop[] = [
  {
    id: "shop-1",
    shopName: "Sri Murugan Cool Bar",
    glassRate: 20,
    golipetRate: 18,
    location: "Gandhipuram, Coimbatore",
  },
  {
    id: "shop-2",
    shopName: "Anandha Bakery & Mart",
    glassRate: 22,
    golipetRate: 19,
    location: "RS Puram, Coimbatore",
  },
  {
    id: "shop-3",
    shopName: "Kaveri Super Market",
    glassRate: 21,
    golipetRate: 18.5,
    location: "Peelamedu, Coimbatore",
  },
  {
    id: "shop-4",
    shopName: "Senthil Fresh Juice",
    glassRate: 20,
    golipetRate: 17.5,
    location: "Saravanampatti, Coimbatore",
  },
];

export default function ShopsOnboardPage() {
  const router = useRouter();
  const [shops, setShops] = useState<Shop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingShopId, setEditingShopId] = useState<string | null>(null);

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

  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const pressedOutsideRef = useRef(false);

  const titleId = useId();
  const shopNameId = useId();
  const glassRateId = useId();
  const golipetRateId = useId();
  const locationId = useId();

  const openModal = () => {
    formRef.current?.reset();
    setEditingShopId(null);
    setShopName("");
    setGlassRate("");
    setGolipetRate("");
    setLocation("");
    dialogRef.current?.showModal();
  };

  const openEditModal = (shop: Shop) => {
    formRef.current?.reset();
    setEditingShopId(shop.id);
    setShopName(shop.shopName);
    setGlassRate(String(shop.glassRate));
    setGolipetRate(String(shop.golipetRate));
    setLocation(shop.location);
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = shopName.trim();
    const trimmedLocation = location.trim();
    const parsedGlass = Number(glassRate);
    const parsedGolipet = Number(golipetRate);

    if (
      !trimmedName ||
      !trimmedLocation ||
      Number.isNaN(parsedGlass) ||
      Number.isNaN(parsedGolipet) ||
      parsedGlass < 0 ||
      parsedGolipet < 0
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
        <div className="flex items-center justify-between px-1">
          <p className="text-sm font-semibold text-[var(--foreground-muted)]">
            {isLoading ? (
              "Loading onboarded shops..."
            ) : (
              <>
                Showing{" "}
                <span className="font-bold text-[var(--foreground)]">
                  {shops.length}
                </span>{" "}
                onboarded shops
              </>
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shops.map((shop) => (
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
                </div>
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
            </article>
          ))}
        </div>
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
    </div>
  );
}
