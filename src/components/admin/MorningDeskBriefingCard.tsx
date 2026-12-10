"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import {
  buildDailyDeskBriefingText,
  buildSelfBriefingWhatsAppUrl,
} from "@/lib/deskWhatsapp";

interface MorningDeskBriefingCardProps {
  selectedDateISO: string;
}

export function MorningDeskBriefingCard({
  selectedDateISO,
}: MorningDeskBriefingCardProps) {
  const { bookings, services, inquiries, clients, devoteeReflections } =
    useAppStore();

  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const missingVideoLinksCount = useMemo(() => {
    return bookings.filter((booking) => {
      if (booking.slot.dateAnchor !== selectedDateISO) return false;
      if (booking.status !== "confirmed") return false;
      if (
        booking.deliveryMode !== "online_video" &&
        booking.deliveryMode !== "online_audio"
      ) {
        return false;
      }
      const url = (booking.meetingUrl ?? booking.meetingLink ?? "").trim();
      return url.length === 0;
    }).length;
  }, [bookings, selectedDateISO]);

  const newInquiries = useMemo(
    () => inquiries.filter((inquiry) => inquiry.status === "new"),
    [inquiries]
  );

  const pendingReschedulesCount = useMemo(
    () => bookings.filter((booking) => Boolean(booking.rescheduleRequest)).length,
    [bookings]
  );

  const pendingReflectionsCount = useMemo(
    () => devoteeReflections.filter((reflection) => !reflection.isPublished).length,
    [devoteeReflections]
  );

  const briefingText = useMemo(
    () =>
      buildDailyDeskBriefingText({
        dateISO: selectedDateISO,
        bookings,
        services,
        newInquiriesCount: newInquiries.length,
        pendingReschedulesCount,
        pendingReflectionsCount,
        clients,
        newInquiries,
      }),
    [
      selectedDateISO,
      bookings,
      services,
      newInquiries,
      pendingReschedulesCount,
      pendingReflectionsCount,
      clients,
    ]
  );

  const whatsappShareUrl = useMemo(
    () => buildSelfBriefingWhatsAppUrl(briefingText),
    [briefingText]
  );

  async function handleCopyBriefing() {
    try {
      await navigator.clipboard.writeText(briefingText);
      setCopied(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      setCopied(false);
    }
  }

  const alertTiles = [
    {
      id: "missing-links",
      label: "Online Video Links Needed",
      count: missingVideoLinksCount,
      activeCue: "Attach link today",
    },
    {
      id: "new-inquiries",
      label: "New Sacred Inquiries",
      count: newInquiries.length,
      activeCue: "Awaiting callback",
    },
    {
      id: "pending-reschedules",
      label: "Pending Reschedules",
      count: pendingReschedulesCount,
      activeCue: "Review slot",
    },
    {
      id: "pending-reflections",
      label: "Reflections Awaiting Approval",
      count: pendingReflectionsCount,
      activeCue: "Ready to review",
    },
  ];

  return (
    <section
      aria-labelledby="morning-desk-briefing-heading"
      className="no-print space-y-4 rounded-2xl border border-border-subtle bg-[#F3ECE1] p-5 md:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
            DAILY DESK DIGEST
          </p>
          <h2
            id="morning-desk-briefing-heading"
            className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl"
          >
            Morning Schedule Briefing &amp; Action Alerts
          </h2>
          <p className="mt-0.5 text-xs text-umber">
            IST Schedule Date: {selectedDateISO} • Quick pre-session check &amp;
            one-tap WhatsApp summary
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopyBriefing}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border-strong bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/40 sm:text-sm"
          >
            {copied ? "Copied ✓" : "Copy WhatsApp Briefing"}
          </button>

          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kumkum/50 sm:text-sm"
          >
            Forward Briefing on WhatsApp ↗
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {alertTiles.map((tile) => {
          const hasAction = tile.count > 0;
          return (
            <div
              key={tile.id}
              className={`rounded-xl border bg-[#FAF6F0] p-3 ${
                hasAction ? "border-marigold" : "border-border-subtle"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <p
                  className={`font-display text-2xl font-semibold ${
                    hasAction ? "text-kumkum" : "text-ink"
                  }`}
                >
                  {tile.count}
                </p>
                <span
                  className={`text-[11px] font-semibold uppercase tracking-[0.1em] ${
                    hasAction ? "text-marigold" : "text-umber"
                  }`}
                >
                  {hasAction ? tile.activeCue : "All Set"}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-umber">
                {tile.label}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
