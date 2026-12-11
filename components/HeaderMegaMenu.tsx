"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  BarChart3,
  ChevronDown,
  ClipboardList,
  IndianRupee,
  LogOut,
  Menu,
  Receipt,
  Settings,
  ShoppingBag,
  Store,
  User as UserIcon,
  Wallet,
  X,
} from "lucide-react";
import type { RootState } from "@/lib/redux/store";
import { logout } from "@/lib/redux/slices/authSlice";

interface MegaMenuLink {
  label: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface MegaMenuSection {
  id: "dashboard" | "sales" | "admin";
  label: string;
  href: string;
  summary?: string;
  highlight?: {
    title: string;
    metric: string;
    caption: string;
  };
  groups: {
    heading: string;
    items: MegaMenuLink[];
  }[];
}

const MEGA_MENU_SECTIONS: MegaMenuSection[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/",
    groups: [],
  },
  {
    id: "sales",
    label: "Sales",
    href: "/sales",
    groups: [
      {
        heading: "Sales",
        items: [
          {
            label: "Sale Entry",
            description: "Record new crate sales, flavors, and shop billing",
            href: "/sales",
            icon: ShoppingBag,
          },
          {
            label: "Shops Onboard",
            description: "Register and manage retail shops & distributors",
            href: "/sales/shops-onboard",
            icon: Store,
          },
          {
            label: "Payment Entry",
            description: "Record shop payments and track pending balances",
            href: "/sales/payments",
            icon: Wallet,
          },
        ],
      },
    ],
  },
  {
    id: "admin",
    label: "Admin",
    href: "/reports",
    groups: [
      {
        heading: "Admin",
        items: [
          {
            label: "Monthly Sale Report",
            description: "Monthly shop-wise crates, profit, and collections",
            href: "/reports",
            icon: BarChart3,
          },
          {
            label: "Buy Report",
            description: "Track daily Glass/Goli Pet purchases and empty crate balance",
            href: "/admin/buy-report",
            icon: ClipboardList,
          },
          {
            label: "Buy Price",
            description: "Set Glass and Goli Pet buy price for profit calculation",
            href: "/admin/buy-price",
            icon: IndianRupee,
          },
          {
            label: "Expense",
            description: "Track monthly operational and delivery expenses",
            href: "/admin/expense",
            icon: Receipt,
          },
        ],
      },
    ],
  },
];

function positionPopoverFallback(
  trigger: HTMLElement,
  panel: HTMLElement,
  alignEnd = false
) {
  if (typeof window === "undefined") return;
  if (CSS.supports("position-area", "block-end")) return;

  const triggerRect = trigger.getBoundingClientRect();
  const panelRect = panel.getBoundingClientRect();
  const gap = 10;
  const padding = 12;

  let top = triggerRect.bottom + gap;
  if (top + panelRect.height > window.innerHeight - padding) {
    top = Math.max(padding, triggerRect.top - panelRect.height - gap);
  }

  let left = alignEnd
    ? triggerRect.right - panelRect.width
    : triggerRect.left;
  left = Math.min(
    Math.max(padding, left),
    Math.max(padding, window.innerWidth - panelRect.width - padding)
  );

  panel.style.top = `${top}px`;
  panel.style.left = `${left}px`;
}

export default function HeaderMegaMenu() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);

  const baseId = useId();
  const mobileDrawerId = `${baseId}-mobile-nav`;
  const profileMenuId = `${baseId}-profile-menu`;

  const [openSection, setOpenSection] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<Record<string, boolean>>({
    dashboard: true,
    sales: false,
    report: false,
  });

  const hoverPreviewRef = useRef<string | null>(null);
  const pinnedRef = useRef<string | null>(null);

  const isSectionActive = useCallback(
    (section: MegaMenuSection) => {
      if (section.href === "/") return pathname === "/";
      if (section.id === "admin") {
        return pathname.startsWith("/reports") || pathname.startsWith("/admin");
      }
      return pathname.startsWith(section.href);
    },
    [pathname]
  );

  const closeAllPopovers = useCallback(() => {
    document
      .querySelectorAll<HTMLElement>("[data-kaaraalan-popover]")
      .forEach((el) => {
        if (el.matches(":popover-open")) {
          el.hidePopover();
        }
      });
    hoverPreviewRef.current = null;
    pinnedRef.current = null;
    setOpenSection(null);
    setProfileOpen(false);
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    document
      .querySelectorAll<HTMLElement>("[data-kaaraalan-popover]")
      .forEach((el) => {
        if (el.matches(":popover-open")) {
          el.hidePopover();
        }
      });
    hoverPreviewRef.current = null;
    pinnedRef.current = null;
  }, [pathname]);

  const handleLogout = () => {
    closeAllPopovers();
    dispatch(logout());
    toast.success("Signed out of Kaaraalan");
    router.push("/");
  };

  const displayName = user?.name || "Kaaraalan Admin";
  const displayRole = user?.role || "Operations Lead";
  const displayEmail = user?.email || "admin@kaaraalan.in";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--header-bg)] backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo + Desktop Mega Menu */}
        <div className="flex items-center gap-6 lg:gap-10">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-3 rounded-xl px-1.5 py-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)]"
            aria-label="Kaaraalan Goli Soda Home"
          >
            <Image
              src="/logos.png"
              alt="Kaaraalan Goli Soda"
              width={52}
              height={52}
              priority
              className="h-12 w-12 rounded-full object-contain"
            />
          </Link>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-1.5">
              {MEGA_MENU_SECTIONS.map((section) => {
                const panelId = `${baseId}-mega-${section.id}`;
                const triggerId = `${baseId}-trigger-${section.id}`;
                const active = isSectionActive(section);
                const isOpen = openSection === section.id;

                if (section.groups.length === 0) {
                  return (
                    <li key={section.id} className="relative">
                      <Link
                        href={section.href}
                        onClick={closeAllPopovers}
                        aria-current={active ? "page" : undefined}
                        className={`group relative inline-flex items-center rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)] ${
                          active
                            ? "bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]"
                            : "text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                        }`}
                      >
                        <span>{section.label}</span>
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-3 -bottom-[1.05rem] h-0.5 rounded-full bg-[var(--brand-crimson)]"
                          />
                        )}
                      </Link>
                    </li>
                  );
                }

                return (
                  <li
                    key={section.id}
                    className="relative"
                    onPointerEnter={(e) => {
                      if (
                        e.pointerType === "touch" ||
                        !window.matchMedia("(hover: hover)").matches
                      ) {
                        return;
                      }
                      const panel = document.getElementById(panelId);
                      const trigger = document.getElementById(triggerId);
                      if (!panel || !trigger) return;
                      if (!panel.matches(":popover-open")) {
                        hoverPreviewRef.current = section.id;
                        (
                          panel as HTMLElement & {
                            showPopover: (options?: {
                              source?: HTMLElement;
                            }) => void;
                          }
                        ).showPopover({ source: trigger });
                      }
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === "touch") return;
                      if (
                        hoverPreviewRef.current === section.id &&
                        pinnedRef.current !== section.id
                      ) {
                        const panel = document.getElementById(panelId);
                        if (panel?.matches(":popover-open")) {
                          panel.hidePopover();
                        }
                        hoverPreviewRef.current = null;
                      }
                    }}
                    onBlur={(e) => {
                      const next = e.relatedTarget as Node | null;
                      if (next && !e.currentTarget.contains(next)) {
                        const panel = document.getElementById(panelId);
                        if (panel?.matches(":popover-open")) {
                          panel.hidePopover();
                        }
                      }
                    }}
                  >
                    <button
                      id={triggerId}
                      type="button"
                      popoverTarget={panelId}
                      aria-controls={panelId}
                      aria-expanded={isOpen}
                      aria-current={active ? "page" : undefined}
                      onClick={(e) => {
                        if (
                          hoverPreviewRef.current === section.id &&
                          pinnedRef.current !== section.id
                        ) {
                          e.preventDefault();
                          hoverPreviewRef.current = null;
                          pinnedRef.current = section.id;
                        } else if (pinnedRef.current === section.id) {
                          pinnedRef.current = null;
                        } else {
                          pinnedRef.current = section.id;
                        }
                      }}
                      className={`group relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)] ${active || isOpen
                          ? "bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]"
                          : "text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                        }`}
                    >
                      <span>{section.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-4 w-4 transition-transform duration-150 ${isOpen ? "rotate-180" : ""
                          }`}
                      />
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3 -bottom-[1.05rem] h-0.5 rounded-full bg-[var(--brand-crimson)]"
                        />
                      )}
                    </button>

                    {/* Mega Menu Popover placed immediately after its trigger */}
                    <div
                      id={panelId}
                      popover="auto"
                      data-kaaraalan-popover="true"
                      onToggle={(e) => {
                        const evt = e.nativeEvent as ToggleEvent;
                        const opening = evt.newState === "open";
                        setOpenSection(opening ? section.id : null);
                        if (!opening) {
                          if (hoverPreviewRef.current === section.id) {
                            hoverPreviewRef.current = null;
                          }
                          if (pinnedRef.current === section.id) {
                            pinnedRef.current = null;
                          }
                        } else {
                          const trigger = document.getElementById(triggerId);
                          if (trigger) {
                            positionPopoverFallback(
                              trigger,
                              e.currentTarget,
                              false
                            );
                          }
                        }
                      }}
                      className="kaaraalan-popover mega-popover w-[min(92dvw,40rem)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 text-[var(--foreground)] shadow-[var(--shadow-elevated)]"
                    >
                      {section.summary && (
                        <div className="mb-4 flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-3.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="inline-block h-2 w-2 rounded-full bg-[var(--brand-crimson)]" />
                              <h2 className="text-sm font-bold tracking-wide uppercase text-[var(--foreground)]">
                                {section.label}
                              </h2>
                            </div>
                            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
                              {section.summary}
                            </p>
                          </div>
                          <Link
                            href={section.href}
                            onClick={closeAllPopovers}
                            className="shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--brand-crimson)] hover:text-[var(--brand-crimson)]"
                          >
                            Open {section.label} →
                          </Link>
                        </div>
                      )}

                      <div
                        className={`grid grid-cols-1 gap-4 ${
                          section.groups.length > 1
                            ? "sm:grid-cols-2"
                            : "sm:grid-cols-1"
                        }`}
                      >
                        {section.groups.map((group) => (
                          <div key={group.heading} className="space-y-2">
                            <p className="px-2 text-[11px] font-bold tracking-wider uppercase text-[var(--foreground-muted)]">
                              {group.heading}
                            </p>
                            <ul
                              className={
                                section.groups.length === 1
                                  ? group.items.length >= 3
                                    ? "grid grid-cols-1 gap-2 sm:grid-cols-3"
                                    : "grid grid-cols-1 gap-2 sm:grid-cols-2"
                                  : "space-y-1"
                              }
                            >
                              {group.items.map((item) => {
                                const Icon = item.icon;
                                return (
                                  <li key={item.label}>
                                    <Link
                                      href={item.href}
                                      onClick={closeAllPopovers}
                                      className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--brand-crimson)]"
                                    >
                                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]">
                                        <Icon
                                          aria-hidden="true"
                                          className="h-4 w-4"
                                        />
                                      </span>
                                      <span className="min-w-0 flex-1">
                                        <span className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                                          {item.label}
                                          {item.badge && (
                                            <span className="rounded-full bg-[var(--brand-gold-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--brand-gold)]">
                                              {item.badge}
                                            </span>
                                          )}
                                        </span>
                                        <span className="mt-0.5 block text-xs text-[var(--foreground-muted)]">
                                          {item.description}
                                        </span>
                                      </span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {section.highlight && (
                        <div className="mt-4 flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-gold)]">
                              {section.highlight.title}
                            </p>
                            <p className="text-xs text-[var(--foreground-muted)]">
                              {section.highlight.caption}
                            </p>
                          </div>
                          <span className="text-sm font-bold text-[var(--foreground)]">
                            {section.highlight.metric}
                          </span>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Right: Topmost Right Profile (with Settings & Logout inside) + Mobile Trigger */}
        <div className="flex items-center gap-2.5">
          {/* Profile Trigger */}
          <div className="relative">
            <button
              id={`${baseId}-profile-trigger`}
              type="button"
              popoverTarget={profileMenuId}
              aria-controls={profileMenuId}
              aria-expanded={profileOpen}
              className={`inline-flex items-center gap-2.5 rounded-full border px-2.5 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-crimson)] ${profileOpen
                  ? "border-[var(--brand-crimson)] bg-[var(--brand-crimson-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-crimson)] text-xs font-bold text-white shadow-xs">
                {initials || <UserIcon className="h-4 w-4" />}
              </span>
              <span className="hidden sm:block">
                <span className="block text-xs font-bold leading-tight text-[var(--foreground)]">
                  {displayName}
                </span>
                <span className="block text-[11px] leading-tight text-[var(--foreground-muted)]">
                  {displayRole}
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`hidden h-3.5 w-3.5 text-[var(--foreground-muted)] transition-transform duration-150 sm:block ${profileOpen ? "rotate-180" : ""
                  }`}
              />
            </button>

            {/* Profile Popover placed immediately after its trigger */}
            <div
              id={profileMenuId}
              popover="auto"
              data-kaaraalan-popover="true"
              onToggle={(e) => {
                const evt = e.nativeEvent as ToggleEvent;
                const opening = evt.newState === "open";
                setProfileOpen(opening);
                if (opening) {
                  const trigger = document.getElementById(
                    `${baseId}-profile-trigger`
                  );
                  if (trigger) {
                    positionPopoverFallback(trigger, e.currentTarget, true);
                  }
                }
              }}
              className="kaaraalan-popover profile-popover w-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-2 text-[var(--foreground)] shadow-[var(--shadow-elevated)]"
            >
              <div className="rounded-xl bg-[var(--surface-muted)] px-3 py-2.5">
                <p className="text-sm font-bold text-[var(--foreground)]">
                  {displayName}
                </p>
                <p className="truncate text-xs text-[var(--foreground-muted)]">
                  {displayEmail}
                </p>
                <span className="mt-1.5 inline-flex items-center rounded-full bg-[var(--brand-gold-soft)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--brand-gold)]">
                  {displayRole}
                </span>
              </div>

              <div className="mt-2 space-y-1">
                <Link
                  href="/settings"
                  onClick={closeAllPopovers}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--brand-crimson)]"
                >
                  <Settings
                    aria-hidden="true"
                    className="h-4 w-4 text-[var(--foreground-muted)]"
                  />
                  <span>Settings</span>
                </Link>

                <hr className="my-1 border-[var(--border-subtle)]" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--brand-crimson)] transition-colors hover:bg-[var(--brand-crimson-soft)] focus-visible:outline-2 focus-visible:outline-[var(--brand-crimson)]"
                >
                  <LogOut aria-hidden="true" className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            popoverTarget={mobileDrawerId}
            aria-controls={mobileDrawerId}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] md:hidden"
          >
            {mobileOpen ? (
              <X aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Menu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>

          {/* Mobile Navigation Popover */}
          <div
            id={mobileDrawerId}
            popover="auto"
            data-kaaraalan-popover="true"
            onToggle={(e) => {
              const evt = e.nativeEvent as ToggleEvent;
              setMobileOpen(evt.newState === "open");
            }}
            className="kaaraalan-popover fixed inset-x-3 top-[5rem] m-0 max-h-[calc(100dvh-6rem)] w-auto overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 text-[var(--foreground)] shadow-[var(--shadow-elevated)] md:hidden"
          >
            <div className="space-y-2">
              {MEGA_MENU_SECTIONS.map((section) => {
                if (section.groups.length === 0) {
                  const active = isSectionActive(section);
                  return (
                    <Link
                      key={section.id}
                      href={section.href}
                      onClick={closeAllPopovers}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm font-bold transition-colors ${
                        active
                          ? "bg-[var(--brand-crimson-soft)] text-[var(--brand-crimson)]"
                          : "bg-[var(--surface-muted)]/50 text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      }`}
                    >
                      {section.label}
                    </Link>
                  );
                }

                const expanded = !!mobileExpanded[section.id];
                return (
                  <div
                    key={section.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/50"
                  >
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() =>
                        setMobileExpanded((prev) => ({
                          ...prev,
                          [section.id]: !prev[section.id],
                        }))
                      }
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-sm font-bold text-[var(--foreground)]"
                    >
                      <span>{section.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""
                          }`}
                      />
                    </button>
                    {expanded && (
                      <div className="space-y-1 border-t border-[var(--border-subtle)] px-2 py-2">
                        {section.groups.flatMap((group) =>
                          group.items.map((item) => {
                            const Icon = item.icon;
                            return (
                              <Link
                                key={item.label}
                                href={item.href}
                                onClick={closeAllPopovers}
                                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface)]"
                              >
                                <Icon
                                  aria-hidden="true"
                                  className="h-4 w-4 text-[var(--brand-crimson)]"
                                />
                                <span>{item.label}</span>
                              </Link>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
