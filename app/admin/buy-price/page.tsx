"use client";

import React, { useEffect, useId, useState } from "react";
import toast from "react-hot-toast";
import { IndianRupee, Save } from "lucide-react";
import { getBuyPrice, updateBuyPrice } from "@/services/adminService";

export default function BuyPricePage() {
  const [glassBuyPrice, setGlassBuyPrice] = useState("");
  const [golipetBuyPrice, setGolipetBuyPrice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const glassInputId = useId();
  const golipetInputId = useId();

  useEffect(() => {
    let active = true;
    const loadBuyPrices = async () => {
      try {
        const data = await getBuyPrice();
        if (!active) return;
        setGlassBuyPrice(String(data.glassBuyPrice));
        setGolipetBuyPrice(String(data.golipetBuyPrice));
      } catch {
        // Error toast handled by apiClient interceptor
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    loadBuyPrices();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsedGlass = Number(glassBuyPrice);
    const parsedGolipet = Number(golipetBuyPrice);

    if (
      glassBuyPrice === "" ||
      golipetBuyPrice === "" ||
      Number.isNaN(parsedGlass) ||
      Number.isNaN(parsedGolipet) ||
      parsedGlass < 0 ||
      parsedGolipet < 0
    ) {
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateBuyPrice({
        glassBuyPrice: parsedGlass,
        golipetBuyPrice: parsedGolipet,
      });
      setGlassBuyPrice(String(updated.glassBuyPrice));
      setGolipetBuyPrice(String(updated.golipetBuyPrice));
      toast.success("Buy prices updated");
    } catch {
      // Error toast handled by apiClient interceptor
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 sm:px-6">
        <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
          Buy Price
        </h1>
        <p className="mt-1 text-xs text-[var(--foreground-muted)] sm:text-sm">
          Enter the purchase cost per crate for Glass and Goli Pet used to calculate monthly profit.
        </p>
      </div>

      <section className="max-w-xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
        {isLoading ? (
          <div className="py-6 text-sm font-medium text-[var(--foreground-muted)]">
            Loading current buy prices...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={glassInputId}
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
                >
                  Glass Buy Price (₹)
                </label>
                <div className="relative mt-1.5">
                  <IndianRupee
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground-muted)]"
                  />
                  <input
                    id={glassInputId}
                    name="glassBuyPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={glassBuyPrice}
                    onChange={(e) => setGlassBuyPrice(e.target.value)}
                    placeholder="e.g. 14"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] py-2.5 pr-3.5 pl-9 text-sm font-semibold text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
                  />
                </div>
                <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                  Enter a valid Glass buy price.
                </span>
              </div>

              <div>
                <label
                  htmlFor={golipetInputId}
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--foreground-muted)]"
                >
                  Goli Pet Buy Price (₹)
                </label>
                <div className="relative mt-1.5">
                  <IndianRupee
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground-muted)]"
                  />
                  <input
                    id={golipetInputId}
                    name="golipetBuyPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={golipetBuyPrice}
                    onChange={(e) => setGolipetBuyPrice(e.target.value)}
                    placeholder="e.g. 12"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] py-2.5 pr-3.5 pl-9 text-sm font-semibold text-[var(--foreground)] outline-none transition-colors focus:border-[var(--brand-crimson)] focus:bg-[var(--surface)]"
                  />
                </div>
                <span className="field-error-msg mt-1 text-xs font-medium text-[var(--brand-crimson)]">
                  Enter a valid Goli Pet buy price.
                </span>
              </div>
            </div>

            <div className="flex justify-end border-t border-[var(--border-subtle)] pt-4">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-crimson)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-crimson-hover)] disabled:opacity-60"
              >
                <Save aria-hidden="true" className="h-4 w-4" />
                <span>{isSaving ? "Saving..." : "Save Buy Price"}</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
