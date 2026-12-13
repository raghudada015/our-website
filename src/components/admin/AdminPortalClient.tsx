"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import type { Client } from "@/lib/types";
import { AdminAccessGate } from "./AdminAccessGate";
import { AdminGlobalSearch } from "./AdminGlobalSearch";
import { AdminShell, type AdminTabId } from "./AdminShell";
import { AvailabilityManager } from "./AvailabilityManager";
import { BookingDetailDrawer } from "./BookingDetailDrawer";
import { BookingsManager } from "./BookingsManager";
import { ClientDetailDrawer } from "./ClientDetailDrawer";
import { InquiriesManager } from "./InquiriesManager";
import { InquiryDetailDrawer } from "./InquiryDetailDrawer";
import { MediaCuratorManager } from "./MediaCuratorManager";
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
    raw === "media" ||
    raw === "clients"
  ) {
    return raw;
  }
  return "overview";
}

export function AdminPortalClient() {
  const searchParams = useSearchParams();
  const { bookings, inquiries, devoteeReflections } = useAppStore();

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
            ) : activeTab === "media" ? (
              <MediaCuratorManager />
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
