"use client";

import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
} from "@/lib/timezone";
import type { Client } from "@/lib/types";
import { ClientDetailDrawer } from "./ClientDetailDrawer";

type RegionFilter = "all" | "india" | "international";

function normalizeDigits(phone: string | undefined): string {
  return (phone ?? "").replace(/\D/g, "");
}

function phonesMatch(a: string | undefined, b: string | undefined): boolean {
  const digitsA = normalizeDigits(a);
  const digitsB = normalizeDigits(b);
  if (digitsA.length < 7 || digitsB.length < 7) return false;
  if (digitsA === digitsB) return true;
  return digitsA.slice(-10) === digitsB.slice(-10);
}

export function ClientsDirectoryView() {
  const { clients, bookings, inquiries, payments } = useAppStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("all");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const enrichedClients = useMemo(() => {
    const bookingById = new Map<string, (typeof bookings)[number]>();
    for (const b of bookings) {
      bookingById.set(b.id, b);
    }

    return clients
      .map((client: Client) => {
        const emailLower = client.email.trim().toLowerCase();

        const matchedBookings = bookings.filter((b) => {
          if (b.serviceKind !== "consultation") return false;
          if (b.clientId === client.id) return true;
          if (b.clientEmailSnapshot.trim().toLowerCase() === emailLower) {
            return true;
          }
          return (
            phonesMatch(b.clientPhoneSnapshot, client.phoneE164) ||
            phonesMatch(b.clientPhoneSnapshot, client.whatsappE164)
          );
        });

        const matchedInquiries = inquiries.filter((inq) => {
          if (inq.email.trim().toLowerCase() === emailLower) return true;
          return (
            phonesMatch(inq.phoneWhatsApp, client.phoneE164) ||
            phonesMatch(inq.phoneWhatsApp, client.whatsappE164)
          );
        });

        const matchedBookingIds = new Set(matchedBookings.map((b) => b.id));
        const matchedPayments = payments.filter((p) => {
          const linked = bookingById.get(p.bookingId);
          if (linked && linked.serviceKind !== "consultation") return false;
          return p.clientId === client.id || matchedBookingIds.has(p.bookingId);
        });

        const timestamps = [
          client.updatedAt,
          ...matchedBookings.map((b) => b.updatedAt),
          ...matchedInquiries.map((i) => i.updatedAt),
          ...matchedPayments.map((p) => p.paidAt ?? p.createdAt),
        ].filter(Boolean);

        const lastActivityIso =
          timestamps.sort((a, b) => b.localeCompare(a))[0] ?? client.updatedAt;

        const lastActivityLabel = formatReadableDateInTimezone(
          new Date(lastActivityIso),
          ANCHOR_TIMEZONE
        );

        const locationLabel = [client.city, client.country]
          .filter(Boolean)
          .join(", ");

        return {
          client,
          consultationsCount: matchedBookings.length,
          inquiriesCount: matchedInquiries.length,
          lastActivityIso,
          lastActivityLabel,
          locationLabel,
          primaryPhone: client.whatsappE164 || client.phoneE164,
        };
      })
      .sort((a, b) => b.lastActivityIso.localeCompare(a.lastActivityIso));
  }, [clients, bookings, inquiries, payments]);

  const regionCounts = useMemo(() => {
    let india = 0;
    let international = 0;
    for (const item of enrichedClients) {
      if (item.client.region === "india") india += 1;
      else international += 1;
    }
    return {
      all: enrichedClients.length,
      india,
      international,
    };
  }, [enrichedClients]);

  const filteredClients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return enrichedClients.filter((item) => {
      if (regionFilter !== "all" && item.client.region !== regionFilter) {
        return false;
      }

      if (!query) return true;

      const haystack = [
        item.client.fullName,
        item.client.email,
        item.client.phoneE164,
        item.client.whatsappE164 ?? "",
        item.client.city ?? "",
        item.client.country,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [enrichedClients, searchQuery, regionFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== "" || regionFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Search & Region Filter Bar */}
      <div className="space-y-3 rounded-2xl border border-border-subtle bg-parchment/50 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <label htmlFor="clients-search" className="sr-only">
              Search devotees
            </label>
            <input
              id="clients-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search devotee name, email, WhatsApp, city or country..."
              className="min-h-[44px] w-full rounded-xl border border-border-subtle bg-[#FAF6F0] px-4 text-base text-ink placeholder:text-umber/60 focus:border-kumkum focus:outline-none"
            />
          </div>

          <p className="shrink-0 text-xs font-medium text-umber">
            {filteredClients.length} devotee
            {filteredClients.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all" as const, label: `All Devotees (${regionCounts.all})` },
              { id: "india" as const, label: `India (${regionCounts.india})` },
              {
                id: "international" as const,
                label: `Global / NRI (${regionCounts.international})`,
              },
            ] as const
          ).map((pill) => {
            const active = regionFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setRegionFilter(pill.id)}
                className={
                  active
                    ? "min-h-[44px] rounded-full border border-kumkum bg-kumkum px-4 text-xs font-semibold text-[#FAF6F0] sm:text-sm"
                    : "min-h-[44px] rounded-full border border-border-subtle bg-[#FAF6F0] px-4 text-xs font-medium text-umber transition-colors hover:border-marigold hover:text-ink sm:text-sm"
                }
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State vs. Directory List */}
      {filteredClients.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-[#FAF6F0] p-8 text-center">
          <p className="font-display text-lg font-semibold text-ink">
            No matching devotees found
          </p>
          <p className="mt-1 text-sm text-umber">
            Adjust your search term or region filter to view devotee profiles.
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setRegionFilter("all");
              }}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-kumkum bg-kumkum px-5 text-sm font-semibold text-[#FAF6F0]"
            >
              Clear Filters
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {/* Mobile Stacked Cards (< md) */}
          <div className="space-y-3 md:hidden">
            {filteredClients.map((item) => (
              <article
                key={item.client.id}
                onClick={() => setSelectedClient(item.client)}
                className="cursor-pointer space-y-3 rounded-xl border border-border-subtle bg-[#FAF6F0] p-4 transition-colors hover:border-marigold"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold text-ink">
                      {item.client.fullName}
                    </h3>
                    <p className="text-xs text-umber">
                      {item.locationLabel || item.client.country}
                    </p>
                  </div>
                  <span
                    className={
                      item.client.region === "india"
                        ? "shrink-0 rounded-full border border-border-subtle bg-parchment px-2.5 py-0.5 text-[11px] font-semibold text-umber"
                        : "shrink-0 rounded-full border border-marigold/60 bg-marigold/15 px-2.5 py-0.5 text-[11px] font-semibold text-ink"
                    }
                  >
                    {item.client.region === "india" ? "India" : "Global / NRI"}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-umber">
                  <p className="truncate">{item.primaryPhone}</p>
                  <p className="truncate">{item.client.email}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                  <p className="text-xs font-medium text-ink">
                    {item.consultationsCount} Consultation
                    {item.consultationsCount === 1 ? "" : "s"} •{" "}
                    {item.inquiriesCount} Inquir
                    {item.inquiriesCount === 1 ? "y" : "ies"}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedClient(item.client);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-kumkum/40 bg-parchment/70 px-3.5 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-kumkum hover:text-[#FAF6F0]"
                  >
                    View History →
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Desktop Hairline-Divided Table (md+) */}
          <div className="hidden overflow-x-auto rounded-2xl border border-border-subtle bg-[#FAF6F0] md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-parchment/75 text-xs font-semibold uppercase tracking-[0.12em] text-umber">
                  <th className="px-4 py-3.5">Devotee &amp; Location</th>
                  <th className="px-4 py-3.5">Contact</th>
                  <th className="px-4 py-3.5">Consultations</th>
                  <th className="px-4 py-3.5">Inquiries</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filteredClients.map((item) => (
                  <tr
                    key={item.client.id}
                    tabIndex={0}
                    onClick={() => setSelectedClient(item.client)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedClient(item.client);
                      }
                    }}
                    className="cursor-pointer transition-colors hover:bg-parchment/45 focus-visible:bg-parchment/60 focus-visible:outline-none"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-ink">
                          {item.client.fullName}
                        </span>
                        <span
                          className={
                            item.client.region === "india"
                              ? "rounded-full border border-border-subtle bg-parchment px-2 py-0.5 text-[10px] font-semibold text-umber"
                              : "rounded-full border border-marigold/60 bg-marigold/15 px-2 py-0.5 text-[10px] font-semibold text-ink"
                          }
                        >
                          {item.client.region === "india" ? "India" : "NRI"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-umber">
                        {item.locationLabel || item.client.country} • Last active{" "}
                        {item.lastActivityLabel}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-umber">
                      <p className="font-medium text-ink">{item.primaryPhone}</p>
                      <p className="mt-0.5">{item.client.email}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-sm font-semibold text-ink">
                      {item.consultationsCount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-sm font-semibold text-ink">
                      {item.inquiriesCount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedClient(item.client);
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-kumkum/40 bg-[#FAF6F0] px-4 text-xs font-semibold text-kumkum transition-colors hover:border-kumkum hover:bg-kumkum hover:text-[#FAF6F0]"
                      >
                        View History →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Devotee Profile & Unified Activity Drawer */}
      <ClientDetailDrawer
        client={selectedClient}
        onClose={() => setSelectedClient(null)}
      />
    </div>
  );
}
