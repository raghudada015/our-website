"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
} from "@/lib/timezone";
import type {
  ServiceInquiryIntent,
  ServiceInquiryStatus,
} from "@/lib/types";
import { InquiryDetailDrawer } from "./InquiryDetailDrawer";
import { KathaScheduleManager } from "./KathaScheduleManager";
import { MediaCuratorManager } from "./MediaCuratorManager";
import { NewDeskInquiryDrawer } from "./NewDeskInquiryDrawer";

interface InquiriesManagerProps {
  onJumpToCalendar?: () => void;
}

type DeskSubTab = "inquiries" | "katha-events" | "media";

type StatusFilter = "all" | ServiceInquiryStatus;
type IntentFilter = "all" | ServiceInquiryIntent;

const INTENT_LABELS: Record<ServiceInquiryIntent, string> = {
  pooja: "Pooja & Vidhi",
  "e-pooja": "Live NRI E-Pooja",
  katha: "Shrimad Bhagwat Katha",
  general: "General",
};

const STATUS_LABELS: Record<ServiceInquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  finalized: "Finalized",
  archived: "Archived",
};

const STATUS_TABS: ReadonlyArray<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "finalized", label: "Finalized" },
  { id: "archived", label: "Archived" },
];

export function InquiriesManager({
  onJumpToCalendar,
}: InquiriesManagerProps) {
  const { inquiries } = useAppStore();

  const [subTab, setSubTab] = useState<DeskSubTab>("inquiries");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [intentFilter, setIntentFilter] = useState<IntentFilter>("all");
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(
    null
  );
  const [isNewDrawerOpen, setIsNewDrawerOpen] = useState(false);

  const sortedInquiries = useMemo(
    () =>
      [...inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [inquiries]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: sortedInquiries.length,
      new: 0,
      contacted: 0,
      finalized: 0,
      archived: 0,
    };

    for (const item of sortedInquiries) {
      counts[item.status] += 1;
    }
    return counts;
  }, [sortedInquiries]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedInquiries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (intentFilter !== "all" && item.intent !== intentFilter) return false;
      if (!q) return true;

      return (
        item.fullName.toLowerCase().includes(q) ||
        item.inquiryReference.toLowerCase().includes(q) ||
        item.phoneWhatsApp.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q) ||
        (item.serviceTitle ?? "").toLowerCase().includes(q) ||
        item.familyGotraOrNotes.toLowerCase().includes(q)
      );
    });
  }, [sortedInquiries, statusFilter, intentFilter, searchQuery]);

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setIntentFilter("all");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-marigold">
            Connect-to-Finalize Desk
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Pooja, Live E-Pooja, Kathas &amp; Media
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-full border border-kumkum bg-kumkum px-3.5 py-1 text-xs font-semibold text-ivory">
            New: {statusCounts.new}
          </span>
          <span className="inline-flex rounded-full border border-border-subtle bg-parchment px-3.5 py-1 text-xs font-semibold text-ink">
            Total: {statusCounts.all}
          </span>
          <button
            type="button"
            onClick={() => setIsNewDrawerOpen(true)}
            className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515]"
          >
            + Log Desk Inquiry
          </button>
        </div>
      </div>

      {/* Sub-navigation Switcher: Inquiries | Public Katha Announcements | Media Curator */}
      <div
        role="tablist"
        aria-label="Pooja, Katha & Media views"
        className="inline-flex w-full flex-wrap gap-1.5 rounded-xl border border-border-subtle bg-parchment p-1 sm:w-auto"
      >
        {(
          [
            { id: "inquiries" as const, label: "Sacred Inquiries (INQ)" },
            { id: "katha-events" as const, label: "Public /katha Schedule" },
            { id: "media" as const, label: "Sacred Media (/media)" },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={
                active
                  ? "min-h-[44px] flex-1 rounded-lg bg-kumkum px-4 text-xs font-semibold text-[#FAF6F0] transition-colors sm:flex-none sm:text-sm"
                  : "min-h-[44px] flex-1 rounded-lg px-4 text-xs font-medium text-umber transition-colors hover:text-ink sm:flex-none sm:text-sm"
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === "katha-events" ? (
        <KathaScheduleManager />
      ) : subTab === "media" ? (
        <MediaCuratorManager />
      ) : (
        <>

      {/* Filter Toolbar */}
      <div className="space-y-4 rounded-2xl border border-border-subtle bg-parchment/60 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-8">
            <label htmlFor="inquiries-search" className="sr-only">
              Search inquiries by devotee name, reference, city, phone, or
              service
            </label>
            <input
              id="inquiries-search"
              type="search"
              placeholder="Search by devotee name, ref (INQ-...), city, phone, or offering..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="inquiries-intent-filter" className="sr-only">
              Filter inquiries by category
            </label>
            <select
              id="inquiries-intent-filter"
              value={intentFilter}
              onChange={(event) =>
                setIntentFilter(event.target.value as IntentFilter)
              }
              className="min-h-[44px] w-full rounded-xl border border-border-strong bg-ivory px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="pooja">Pooja &amp; Vidhi</option>
              <option value="e-pooja">Live NRI E-Pooja</option>
              <option value="katha">Shrimad Bhagwat Katha</option>
              <option value="general">General Inquiry</option>
            </select>
          </div>
        </div>

        {/* Status Pills */}
        <div className="overflow-x-auto pb-1">
          <div
            role="group"
            aria-label="Filter inquiries by status"
            className="inline-flex flex-nowrap items-center gap-2 sm:flex-wrap"
          >
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "border-kumkum bg-kumkum text-ivory"
                      : "border-border-subtle bg-ivory text-ink hover:border-marigold"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      isActive
                        ? "bg-ivory/20 text-ivory"
                        : "bg-parchment text-umber"
                    }`}
                  >
                    {statusCounts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredInquiries.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-parchment/50 p-8 text-center">
          <p className="font-display text-2xl font-semibold text-ink">
            No matching inquiries found
          </p>
          <p className="mt-1.5 text-sm text-umber">
            Clear active filters to inspect all Pooja, Live E-Pooja, and Katha
            requests.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-ivory px-6 py-2 text-sm font-semibold text-kumkum hover:border-marigold"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Stacked Cards (< md) */}
          <div className="space-y-3 md:hidden">
            {filteredInquiries.map((inquiry) => {
              const digits = inquiry.phoneWhatsApp.replace(/\D/g, "");
              const whatsappHref = `https://wa.me/${digits}?text=${encodeURIComponent(
                `Radhe Radhe ${inquiry.fullName}! Reaching out from Pujya Shree Raghu Dada's Seva Desk regarding inquiry ${inquiry.inquiryReference}.`
              )}`;

              return (
                <article
                  key={inquiry.id}
                  className="space-y-3 rounded-2xl border border-border-subtle bg-ivory p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-kumkum">
                      {inquiry.inquiryReference}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-medium text-ink">
                        {INTENT_LABELS[inquiry.intent]}
                      </span>
                      <span className="rounded-full border border-marigold/55 bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                        {STATUS_LABELS[inquiry.status]}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="font-semibold text-ink">{inquiry.fullName}</p>
                    <p className="text-xs text-umber">
                      {inquiry.city}
                      {inquiry.country && inquiry.country !== inquiry.city
                        ? `, ${inquiry.country}`
                        : ""}
                    </p>
                  </div>

                  <div className="border-t border-border-subtle pt-2.5 text-xs">
                    <p className="font-semibold text-ink">
                      {inquiry.serviceTitle || INTENT_LABELS[inquiry.intent]}
                    </p>
                    {inquiry.preferredDateOrMonth ? (
                      <p className="mt-1 text-umber">
                        Preferred: {inquiry.preferredDateOrMonth}
                      </p>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-3 py-2 text-xs font-semibold text-ivory"
                    >
                      WhatsApp ↗
                    </a>
                    <button
                      type="button"
                      onClick={() => setSelectedInquiryId(inquiry.id)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-parchment/70 px-3 py-2 text-xs font-semibold text-ink"
                    >
                      Review &amp; Notes →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Operational Table (md+) */}
          <div className="hidden overflow-hidden rounded-2xl border border-border-subtle bg-ivory md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-border-subtle bg-parchment/80 text-[11px] font-semibold uppercase tracking-wider text-umber">
                  <tr>
                    <th className="px-4 py-3.5">Ref &amp; Status</th>
                    <th className="px-4 py-3.5">Devotee &amp; Location</th>
                    <th className="px-4 py-3.5">Intent &amp; Offering</th>
                    <th className="px-4 py-3.5">Preferred Dates</th>
                    <th className="px-4 py-3.5">Submitted (IST)</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filteredInquiries.map((inquiry) => {
                    const submittedDate = formatReadableDateInTimezone(
                      new Date(inquiry.createdAt),
                      ANCHOR_TIMEZONE
                    );

                    return (
                      <tr
                        key={inquiry.id}
                        className="transition-colors hover:bg-parchment/35"
                      >
                        <td className="px-4 py-3.5 align-top">
                          <p className="font-mono text-xs font-semibold text-kumkum">
                            {inquiry.inquiryReference}
                          </p>
                          <span className="mt-1 inline-flex rounded-full border border-marigold/50 bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-kumkum">
                            {STATUS_LABELS[inquiry.status]}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <p className="font-semibold text-ink">
                            {inquiry.fullName}
                          </p>
                          <p className="mt-0.5 text-xs text-umber">
                            {inquiry.city}
                            {inquiry.country && inquiry.country !== inquiry.city
                              ? `, ${inquiry.country}`
                              : ""}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 align-top">
                          <span className="inline-flex rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                            {INTENT_LABELS[inquiry.intent]}
                          </span>
                          <p className="mt-1 max-w-[230px] text-xs font-medium text-umber">
                            {inquiry.serviceTitle ||
                              INTENT_LABELS[inquiry.intent]}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 align-top text-xs text-ink">
                          {inquiry.preferredDateOrMonth || "Flexible / TBD"}
                        </td>

                        <td className="px-4 py-3.5 align-top text-xs text-umber">
                          {submittedDate}
                        </td>

                        <td className="px-4 py-3.5 text-right align-top">
                          <button
                            type="button"
                            onClick={() => setSelectedInquiryId(inquiry.id)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-parchment/70 px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:text-kumkum"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Detail Slide-Over Drawer */}
      <InquiryDetailDrawer
        inquiryId={selectedInquiryId}
        onClose={() => setSelectedInquiryId(null)}
        onJumpToCalendar={onJumpToCalendar}
      />

      {/* Manual Desk Inquiry Drawer */}
      <NewDeskInquiryDrawer
        isOpen={isNewDrawerOpen}
        onClose={() => setIsNewDrawerOpen(false)}
      />
        </>
      )}
    </div>
  );
}
