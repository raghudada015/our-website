"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import type { Client } from "@/lib/types";
import { AdminAccessGate } from "./AdminAccessGate";
import { AdminGlobalSearch } from "./AdminGlobalSearch";
import { AdminLiveAlertsBar } from "./AdminLiveAlertsBar";
import { AdminShell, type AdminTabId } from "./AdminShell";
import { AvailabilityManager } from "./AvailabilityManager";
import { BookingDetailDrawer } from "./BookingDetailDrawer";
import { BookingsManager } from "./BookingsManager";
import { ClientDetailDrawer } from "./ClientDetailDrawer";
import { InquiriesManager } from "./InquiriesManager";
import { InquiryDetailDrawer } from "./InquiryDetailDrawer";
// Commented out so Sacred Media manager stays in codebase but is hidden from client admin panel:
// import { MediaCuratorManager } from "./MediaCuratorManager";
import { OverviewDashboard } from "./OverviewDashboard";
import { PaymentsClientsManager } from "./PaymentsClientsManager";
import { ReflectionsManager } from "./ReflectionsManager";

function parseTabParam(raw: string | null): AdminTabId {
  if (
    raw === "overview" ||
    raw === "bookings" ||
    raw === "inquiries" ||
    raw === "schedule" ||
    raw === "content" ||
    // raw === "media" ||
    raw === "clients"
  ) {
    return raw;
  }
  return "overview";
}

export function AdminPortalClient() {
  const searchParams = useSearchParams();
  const {
    bookings,
    inquiries,
    devoteeReflections,
    dataSource,
    adminSyncError,
    syncAdminStateFromServer,
  } = useAppStore();
  const [isRetryingSync, setIsRetryingSync] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTabId>(() =>
    parseTabParam(searchParams.get("tab"))
  );
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickBookingId, setQuickBookingId] = useState<string | null>(null);
  const [quickInquiryId, setQuickInquiryId] = useState<string | null>(null);
  const [quickClient, setQuickClient] = useState<Client | null>(null);

  const upcomingBookingsCount = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.serviceKind === "consultation" &&
          (b.status === "confirmed" ||
            b.status === "pending_confirmation" ||
            b.status === "pending_payment" ||
            b.status === "rescheduled")
      ).length,
    [bookings]
  );

  const newInquiriesCount = useMemo(
    () => inquiries.filter((inq) => inq.status === "new").length,
    [inquiries]
  );

  const pendingReflectionsCount = useMemo(
    () => devoteeReflections.filter((r) => !r.isPublished).length,
    [devoteeReflections]
  );

  const handleSelectTab = (nextTab: AdminTabId) => {
    setActiveTab(nextTab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", nextTab);
      window.history.replaceState({}, "", url.toString());
    }
  };

  return (
    <AdminAccessGate>
      {({ onLock }) => (
        <>
          <AdminShell
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            upcomingBookingsCount={upcomingBookingsCount}
            newInquiriesCount={newInquiriesCount}
            pendingReflectionsCount={pendingReflectionsCount}
            onOpenSearch={() => setIsSearchOpen(true)}
            onLock={onLock}
          >
            {dataSource !== "supabase" || adminSyncError ? (
              <div
                role="alert"
                className="mb-6 flex flex-col gap-3 rounded-2xl border-2 border-kumkum bg-[#FDF2EE] p-4 text-ink shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-kumkum">
                    Not Connected to Live Database • Sample / Local Data Only
                  </p>
                  <p className="text-sm font-semibold text-ink">
                    Do NOT treat these bookings, payments, or inquiries as real
                    Razorpay customer records.
                  </p>
                  <p className="text-xs leading-relaxed text-umber">
                    {adminSyncError ||
                      "Server database did not sync. Ensure supabase/schema.sql and supabase/reset_and_seed.sql have been executed on your active Supabase project."}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isRetryingSync}
                  onClick={() => {
                    setIsRetryingSync(true);
                    void syncAdminStateFromServer().finally(() => {
                      setIsRetryingSync(false);
                    });
                  }}
                  className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-kumkum-hover disabled:opacity-70"
                >
                  {isRetryingSync ? "Syncing…" : "Retry Live Sync"}
                </button>
              </div>
            ) : null}

            {dataSource === "supabase" && !adminSyncError ? (
              <AdminLiveAlertsBar
                onInspectBooking={(bookingId) => {
                  setQuickInquiryId(null);
                  setQuickClient(null);
                  setQuickBookingId(bookingId);
                }}
                onInspectInquiry={(inquiryId) => {
                  setQuickBookingId(null);
                  setQuickClient(null);
                  setQuickInquiryId(inquiryId);
                }}
                onOpenReviewsTab={() => handleSelectTab("content")}
              />
            ) : null}

            {activeTab === "overview" ? (
              <OverviewDashboard
                onNavigateTab={handleSelectTab}
                onInspectBooking={(bookingId) => {
                  setQuickInquiryId(null);
                  setQuickClient(null);
                  setQuickBookingId(bookingId);
                }}
                onInspectInquiry={(inquiryId) => {
                  setQuickBookingId(null);
                  setQuickClient(null);
                  setQuickInquiryId(inquiryId);
                }}
              />
            ) : activeTab === "bookings" ? (
              <BookingsManager />
            ) : activeTab === "inquiries" ? (
              <InquiriesManager
                onJumpToCalendar={() => handleSelectTab("overview")}
              />
            ) : activeTab === "schedule" ? (
              <AvailabilityManager />
            ) : activeTab === "content" ? (
              <ReflectionsManager />
            /* ) : activeTab === "media" ? (
              <MediaCuratorManager /> */
            ) : (
              <PaymentsClientsManager />
            )}
          </AdminShell>

          <AdminGlobalSearch
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectBooking={(booking) => {
              setQuickInquiryId(null);
              setQuickClient(null);
              setQuickBookingId(booking.id);
            }}
            onSelectInquiry={(inquiry) => {
              setQuickBookingId(null);
              setQuickClient(null);
              setQuickInquiryId(inquiry.id);
            }}
            onSelectClient={(client) => {
              setQuickBookingId(null);
              setQuickInquiryId(null);
              setQuickClient(client);
            }}
          />

          <BookingDetailDrawer
            bookingId={quickBookingId}
            onClose={() => setQuickBookingId(null)}
          />

          <InquiryDetailDrawer
            inquiryId={quickInquiryId}
            onClose={() => setQuickInquiryId(null)}
            onJumpToCalendar={() => handleSelectTab("overview")}
          />

          <ClientDetailDrawer
            client={quickClient}
            onClose={() => setQuickClient(null)}
          />
        </>
      )}
    </AdminAccessGate>
  );
}
