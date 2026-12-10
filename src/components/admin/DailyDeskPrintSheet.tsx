"use client";

import { useMemo } from "react";
import { ANCHOR_TIMEZONE, formatReadableDateInTimezone } from "@/lib/timezone";
import type {
  Booking,
  Client,
  DeliveryMode,
  DevoteeLanguage,
  Service,
} from "@/lib/types";

interface DailyDeskPrintSheetProps {
  dateISO: string;
  dateReadable: string;
  bookings: Booking[];
  clients: Client[];
  services: Service[];
}

const MODE_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video",
  online_audio: "Online Audio",
  in_person_temple: "In-Person (Mandir)",
  in_person_residence: "In-Person",
  on_site_katha: "On-Site",
};

const LANGUAGE_LABELS: Record<DevoteeLanguage, string> = {
  en: "English",
  gu: "Gujarati",
  hi: "Hindi",
};

function formatIstClock(utcIso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(utcIso))
    .replace(/\s+/g, " ")
    .trim();
}

function isActivePrintableStatus(status: Booking["status"]): boolean {
  return (
    status === "confirmed" ||
    status === "rescheduled" ||
    status === "pending_confirmation" ||
    status === "pending_payment"
  );
}

export function DailyDeskPrintSheet({
  dateISO,
  dateReadable,
  bookings,
  clients,
  services,
}: DailyDeskPrintSheetProps) {
  const clientById = useMemo(() => {
    const map = new Map<string, Client>();
    for (const c of clients) {
      map.set(c.id, c);
    }
    return map;
  }, [clients]);

  const serviceById = useMemo(() => {
    const map = new Map<string, Service>();
    for (const s of services) {
      map.set(s.id, s);
    }
    return map;
  }, [services]);

  const todayRows = useMemo(() => {
    return bookings
      .filter(
        (b) =>
          b.serviceKind === "consultation" &&
          b.slot.dateAnchor === dateISO &&
          isActivePrintableStatus(b.status)
      )
      .sort((a, b) => a.slot.startTimeUtc.localeCompare(b.slot.startTimeUtc));
  }, [bookings, dateISO]);

  const upcomingFallbackRows = useMemo(() => {
    if (todayRows.length > 0) return [];
    return bookings
      .filter(
        (b) =>
          b.serviceKind === "consultation" &&
          b.slot.dateAnchor >= dateISO &&
          isActivePrintableStatus(b.status)
      )
      .sort((a, b) => a.slot.startTimeUtc.localeCompare(b.slot.startTimeUtc))
      .slice(0, 12);
  }, [bookings, dateISO, todayRows.length]);

  const rowsToRender =
    todayRows.length > 0 ? todayRows : upcomingFallbackRows;
  const confirmedCount = todayRows.filter(
    (b) => b.status === "confirmed" || b.status === "rescheduled"
  ).length;

  return (
    <section
      aria-label="Printable Daily Consultation Desk Sheet"
      className="print-only-sheet hidden print:block border border-[#E2D5C1] bg-white p-6 text-[#231B15]"
    >
      {/* Print Header */}
      <header className="flex items-start justify-between gap-4 border-b border-[#E2D5C1] pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C88A2B]">
            RADHE RADHE • JAY DWARKADHISH
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#231B15]">
            Pujya Shree Raghu Dada — Daily Consultation Desk Sheet
          </h1>
          <p className="mt-1 text-xs text-[#5C4E44]">
            IST Schedule Date:{" "}
            <strong className="font-semibold text-[#231B15]">
              {dateReadable} ({dateISO})
            </strong>
          </p>
        </div>

        <div className="border border-[#E2D5C1] px-3 py-2 text-right">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C4E44]">
            Today Confirmed
          </p>
          <p className="font-display text-xl font-semibold text-[#7A1C1C]">
            {confirmedCount}
          </p>
        </div>
      </header>

      {todayRows.length === 0 ? (
        <p className="mt-4 border border-[#E2D5C1] px-3 py-2 text-xs text-[#5C4E44]">
          No consultations scheduled specifically on {dateReadable}. Showing next{" "}
          {upcomingFallbackRows.length} upcoming Astrology &amp; Vastu
          consultations ordered chronologically in IST:
        </p>
      ) : null}

      {rowsToRender.length === 0 ? (
        <p className="mt-6 text-sm text-[#5C4E44]">
          No confirmed or pending consultations scheduled.
        </p>
      ) : (
        <table className="mt-4 w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2D5C1] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C4E44]">
              <th className="py-2 pr-3">IST Time &amp; Mode</th>
              <th className="py-2 pr-3">Devotee &amp; Contact</th>
              <th className="py-2 pr-3">Service &amp; Ref</th>
              <th className="py-2">Birth / Vastu &amp; Desk Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2D5C1]">
            {rowsToRender.map((booking) => {
              const client = clientById.get(booking.clientId);
              const srv = serviceById.get(booking.serviceId);
              const serviceTitle = srv?.title ?? booking.serviceTitleSnapshot;
              const istDate = formatReadableDateInTimezone(
                new Date(booking.slot.startTimeUtc),
                ANCHOR_TIMEZONE
              );
              const istTime = `${formatIstClock(
                booking.slot.startTimeUtc
              )} – ${formatIstClock(booking.slot.endTimeUtc)} IST`;

              const location = client
                ? [client.city, client.country].filter(Boolean).join(", ")
                : booking.slot.clientTimezone;
              const langLabel = client
                ? LANGUAGE_LABELS[client.preferredLanguage]
                : "English";

              const birth = booking.consultationIntake?.birthDetails;
              const birthLine = birth
                ? `Birth: ${birth.dateOfBirth}${
                    birth.timeOfBirth ? ` at ${birth.timeOfBirth}` : ""
                  }${birth.isBirthTimeExact ? " (Exact)" : " (Approx)"} • ${
                    birth.placeOfBirth
                  }`
                : null;

              const questionsLine =
                booking.consultationIntake?.primaryQuestions ||
                booking.specialRequests ||
                null;

              return (
                <tr key={booking.id} className="align-top">
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <p className="font-semibold text-[#231B15]">{istTime}</p>
                    {todayRows.length === 0 ? (
                      <p className="mt-0.5 text-[11px] text-[#5C4E44]">
                        {istDate}
                      </p>
                    ) : null}
                    <p className="mt-0.5 text-[11px] text-[#5C4E44]">
                      {MODE_LABELS[booking.deliveryMode]}
                    </p>
                  </td>

                  <td className="py-3 pr-3">
                    <p className="font-semibold text-[#231B15]">
                      {booking.clientNameSnapshot}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5C4E44]">
                      {location}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#231B15]">
                      {booking.clientPhoneSnapshot} • {langLabel}
                    </p>
                  </td>

                  <td className="py-3 pr-3">
                    <p className="font-medium text-[#231B15]">{serviceTitle}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#7A1C1C]">
                      {booking.bookingReference} • {booking.status.toUpperCase()}
                    </p>
                  </td>

                  <td className="py-3 space-y-1 text-[11px] leading-relaxed text-[#231B15]">
                    {birthLine ? <p>{birthLine}</p> : null}
                    {questionsLine ? (
                      <p className="text-[#5C4E44]">Notes: {questionsLine}</p>
                    ) : null}
                    {booking.adminNotes ? (
                      <p className="font-medium text-[#7A1C1C]">
                        Desk: {booking.adminNotes}
                      </p>
                    ) : null}
                    {!birthLine && !questionsLine && !booking.adminNotes ? (
                      <p className="text-[#5C4E44]">—</p>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
