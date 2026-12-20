"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { ANCHOR_TIMEZONE } from "@/lib/timezone";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";

export type AdminTabId =
  | "overview"
  | "bookings"
  | "inquiries"
  | "schedule"
  | "content"
  // | "media" // Temporarily hidden from client admin panel (kept in codebase for future use)
  | "clients";

interface AdminNavItem {
  id: AdminTabId;
  label: string;
  description: string;
}

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    id: "overview",
    label: "Overview",
    description: "Calendar & Daily Desk",
  },
  {
    id: "bookings",
    label: "Consultations",
    description: "Astrology & Vastu Slots",
  },
  {
    id: "inquiries",
    label: "Pooja & Katha Inquiries",
    description: "Connect Inquiries & Approvals",
  },
  {
    id: "schedule",
    label: "Schedule & Katha Yatra",
    description: "IST Hours, Overrides & Kathas",
  },
  {
    id: "content",
    label: "Devotee Reviews",
    description: "Testimonials & Blessings",
  },
  // Commented out so Sacred Media manager is hidden from client Admin Panel while keeping public /media intact:
  // {
  //   id: "media",
  //   label: "Sacred Media",
  //   description: "Home & /media Video Links",
  // },
  {
    id: "clients",
    label: "Payments & Clients",
    description: "Transactions & Devotees",
  },
];

interface AdminShellProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  upcomingBookingsCount: number;
  newInquiriesCount: number;
  pendingReflectionsCount?: number;
  onOpenSearch?: () => void;
  onLock: () => void;
  children: ReactNode;
}

function formatLiveIstClock(timestampMs: number): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: ANCHOR_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(timestampMs));
}

export function AdminShell({
  activeTab,
  onSelectTab,
  upcomingBookingsCount,
  newInquiriesCount,
  pendingReflectionsCount = 0,
  onOpenSearch,
  onLock,
  children,
}: AdminShellProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [liveClockMs, setLiveClockMs] = useState<number | null>(null);

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      setLiveClockMs(Date.now());
    }, 0);
    const interval = window.setInterval(() => {
      setLiveClockMs(Date.now());
    }, 30_000);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  useDrawerBehavior(mobileDrawerOpen, () => setMobileDrawerOpen(false));

  useEffect(() => {
    if (!onOpenSearch || typeof window === "undefined") return;

    const handleGlobalSearchShortcut = (event: KeyboardEvent) => {
      const isCmdOrCtrlK =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";

      const targetEl = event.target as HTMLElement | null;
      const tag = targetEl?.tagName?.toLowerCase();
      const isEditable =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        Boolean(targetEl?.isContentEditable);

      const isSlash = !isEditable && event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey;

      if (isCmdOrCtrlK || isSlash) {
        event.preventDefault();
        onOpenSearch();
      }
    };

    window.addEventListener("keydown", handleGlobalSearchShortcut);
    return () =>
      window.removeEventListener("keydown", handleGlobalSearchShortcut);
  }, [onOpenSearch]);

  const activeNav =
    ADMIN_NAV_ITEMS.find((item) => item.id === activeTab) ?? ADMIN_NAV_ITEMS[0];

  const renderBadge = (tabId: AdminTabId, isActive: boolean) => {
    let count: number | null = null;
    if (tabId === "bookings") count = upcomingBookingsCount;
    if (tabId === "inquiries") count = newInquiriesCount;
    if (tabId === "content" && pendingReflectionsCount > 0) {
      count = pendingReflectionsCount;
    }
    if (count === null) return null;

    return (
      <span
        className={`ml-auto inline-flex min-w-[24px] items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
          isActive
            ? "bg-ivory text-kumkum"
            : (tabId === "inquiries" || tabId === "content") && count > 0
              ? "bg-kumkum text-ivory"
              : "border border-border-subtle bg-ivory text-umber"
        }`}
      >
        {count}
      </span>
    );
  };

  const navList = (isMobile: boolean) => (
    <nav aria-label="Admin portal sections" className="space-y-1.5">
      {ADMIN_NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectTab(item.id);
              if (isMobile) setMobileDrawerOpen(false);
            }}
            aria-current={isActive ? "page" : undefined}
            className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left transition-colors ${
              isActive
                ? "border-kumkum bg-kumkum text-ivory"
                : "border-transparent bg-transparent text-ink hover:border-border-subtle hover:bg-ivory/80"
            }`}
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {item.label}
              </span>
              <span
                className={`block truncate text-[11px] ${
                  isActive ? "text-ivory/80" : "text-umber"
                }`}
              >
                {item.description}
              </span>
            </span>
            {renderBadge(item.id, isActive)}
          </button>
        );
      })}
    </nav>
  );

  const handleSignOut = () => {
    void fetch("/api/admin/auth", { method: "DELETE" })
      .catch(() => undefined)
      .finally(() => {
        onLock();
      });
  };

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink lg:flex-row">
      {/* Desktop Left Sidebar (lg+) */}
      <aside className="no-print hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-border-subtle lg:bg-parchment lg:p-4">
        <div className="space-y-5 overflow-y-auto">
          {/* Brand Lockup */}
          <div className="border-b border-border-subtle pb-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-marigold">
              Seva Desk Operations
            </p>
            <p className="mt-1 font-display text-xl font-semibold leading-tight text-ink">
              {ACHARYA_PROFILE.name}
            </p>
            <div className="mt-2.5 rounded-lg border border-border-subtle bg-ivory px-2.5 py-1.5 text-[11px] font-medium text-umber">
              <span className="font-semibold text-kumkum">IST:</span>{" "}
              {liveClockMs ? formatLiveIstClock(liveClockMs) : "Asia/Kolkata"}
            </div>
          </div>

          {navList(false)}
        </div>

        {/* Bottom Actions */}
        <div className="space-y-2 border-t border-border-subtle pt-4">
          <Link
            href="/"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-border-strong bg-ivory px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold"
          >
            <span>View Public Site</span>
            <span aria-hidden="true">↗</span>
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-border-subtle bg-transparent px-3 py-2 text-xs font-semibold text-umber transition-colors hover:border-kumkum hover:text-kumkum"
          >
            Lock Portal
          </button>
        </div>
      </aside>

      {/* Mobile Sticky Header (< lg) */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border-subtle bg-ivory/95 px-4 backdrop-blur-md lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open admin navigation menu"
            aria-expanded={mobileDrawerOpen}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-parchment text-ink"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path
                d="M4 7H20M4 12H20M4 17H20"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-marigold">
              Desk Portal
            </p>
            <p className="truncate font-display text-lg font-semibold leading-tight text-ink">
              {activeNav.label}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onOpenSearch ? (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Open quick lookup search"
              className="inline-flex h-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-[#FAF6F0] px-2.5 text-xs font-medium text-umber transition-colors hover:border-marigold hover:text-ink"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <circle
                  cx="9"
                  cy="9"
                  r="6"
                  stroke="currentColor"
                  strokeWidth="1.75"
                />
                <path
                  d="M13.5 13.5L17.5 17.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
              <span className="hidden sm:inline">Search</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => {
              onSelectTab("overview");
              if (typeof document !== "undefined") {
                window.setTimeout(() => {
                  document
                    .getElementById("unified-calendar-heading")
                    ?.scrollIntoView({ behavior: "smooth" });
                }, 60);
              }
            }}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-kumkum bg-kumkum px-3 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold"
          >
            <span className="sm:hidden">+ Block</span>
            <span className="hidden sm:inline">+ Calendar Block</span>
          </button>
        </div>
      </header>

      {/* Mobile 1-Tap Scrollable Quick Tab Bar (< lg) */}
      <nav
        aria-label="Mobile quick sections"
        className="no-print flex items-center gap-1.5 overflow-x-auto border-b border-border-subtle bg-parchment/80 px-3 py-2 no-scrollbar lg:hidden"
      >
        {ADMIN_NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "border-kumkum bg-kumkum text-ivory"
                  : "border-border-subtle bg-ivory text-ink hover:border-marigold"
              }`}
            >
              <span>{item.label}</span>
              {item.id === "bookings" && upcomingBookingsCount > 0 ? (
                <span
                  className={`rounded-full px-1.5 text-[10px] ${
                    isActive ? "bg-ivory text-kumkum" : "bg-parchment text-umber"
                  }`}
                >
                  {upcomingBookingsCount}
                </span>
              ) : null}
              {item.id === "inquiries" && newInquiriesCount > 0 ? (
                <span
                  className={`rounded-full px-1.5 text-[10px] ${
                    isActive ? "bg-ivory text-kumkum" : "bg-kumkum text-ivory"
                  }`}
                >
                  {newInquiriesCount}
                </span>
              ) : null}
              {item.id === "content" && pendingReflectionsCount > 0 ? (
                <span
                  className={`rounded-full px-1.5 text-[10px] ${
                    isActive ? "bg-ivory text-kumkum" : "bg-kumkum text-ivory"
                  }`}
                >
                  {pendingReflectionsCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin portal navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <button
            type="button"
            aria-label="Close navigation drawer"
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-ink/40"
          />

          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col justify-between border-r border-border-subtle bg-parchment p-4">
            <div className="space-y-5 overflow-y-auto">
              <div className="flex items-start justify-between gap-2 border-b border-border-subtle pb-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-marigold">
                    Seva Desk Operations
                  </p>
                  <p className="mt-0.5 font-display text-xl font-semibold text-ink">
                    {ACHARYA_PROFILE.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-ivory text-ink"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                    <path
                      d="M6 6L18 18M18 6L6 18"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              <div className="rounded-lg border border-border-subtle bg-ivory px-3 py-2 text-xs text-umber">
                <span className="font-semibold text-kumkum">IST:</span>{" "}
                {liveClockMs ? formatLiveIstClock(liveClockMs) : "Asia/Kolkata"}
              </div>

              {navList(true)}
            </div>

            <div className="space-y-2 border-t border-border-subtle pt-4">
              <Link
                href="/"
                onClick={() => setMobileDrawerOpen(false)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-border-strong bg-ivory px-3 py-2 text-xs font-semibold text-ink"
              >
                <span>View Public Site</span>
                <span aria-hidden="true">↗</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  handleSignOut();
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-border-subtle bg-transparent px-3 py-2 text-xs font-semibold text-umber"
              >
                Lock Portal
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 bg-ivory p-4 outline-none sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">
          {onOpenSearch ? (
            <div className="no-print mb-6 hidden items-center justify-between gap-4 border-b border-border-subtle pb-4 lg:flex">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-umber">
                Seva Desk • {activeNav.label}
              </p>

              <button
                type="button"
                onClick={onOpenSearch}
                className="inline-flex min-h-[44px] items-center justify-between gap-4 border border-border-subtle bg-[#FAF6F0] px-3.5 text-sm text-umber transition-colors hover:border-marigold hover:text-ink"
              >
                <span className="inline-flex items-center gap-2">
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <circle
                      cx="9"
                      cy="9"
                      r="6"
                      stroke="currentColor"
                      strokeWidth="1.75"
                    />
                    <path
                      d="M13.5 13.5L17.5 17.5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>Quick Lookup (RD / INQ / Name)...</span>
                </span>
                <kbd className="border border-border-subtle bg-[#F3ECE1] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
                  ⌘K
                </kbd>
              </button>
            </div>
          ) : null}

          {children}
        </div>
      </main>
    </div>
  );
}
