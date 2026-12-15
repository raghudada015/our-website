/**
 * Calendar Invite (.ics) Generator
 * Platform: Pujya Shree Raghu Dada
 *
 * Zero-dependency RFC 5545 generator producing UTC-anchored calendar events
 * so both Indian and overseas NRI devotees get exact local calendar times.
 */

import { ACHARYA_PROFILE } from "./mockData";
import { istDateTimeToUtc } from "./timezone";
import type { Booking, KathaEvent, Service } from "./types";

function toIcsUtcTimestamp(isoString: string): string {
  const date = new Date(isoString);
  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function buildBookingIcsContent(
  booking: Booking,
  service?: Service | null
): string {
  const serviceTitle = service?.title ?? booking.serviceTitleSnapshot;
  const startUtc = toIcsUtcTimestamp(booking.slot.startTimeUtc);
  const endUtc = toIcsUtcTimestamp(booking.slot.endTimeUtc);
  const stampUtc = toIcsUtcTimestamp(booking.createdAt || booking.slot.startTimeUtc);

  const locationText = booking.meetingLink
    ? booking.meetingLink
    : `In-Person Consultation (${ACHARYA_PROFILE.kathaContactDisplay})`;

  const descriptionLines = [
    `Radhe Radhe! Confirmed consultation with ${ACHARYA_PROFILE.name}.`,
    `Booking Reference: ${booking.bookingReference}`,
    `Service: ${serviceTitle}`,
    `Devotee: ${booking.clientNameSnapshot}`,
    booking.meetingLink ? `Video Link: ${booking.meetingLink}` : "",
    `Desk Contact / WhatsApp: ${ACHARYA_PROFILE.kathaContactDisplay}`,
  ].filter(Boolean);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pujya Shree Raghu Dada//Consultation Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${booking.bookingReference}@pujyashreeraghudada.com`,
    `DTSTAMP:${stampUtc}`,
    `DTSTART:${startUtc}`,
    `DTEND:${endUtc}`,
    `SUMMARY:${escapeIcsText(`${serviceTitle} — ${ACHARYA_PROFILE.name}`)}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines.join("\n"))}`,
    `LOCATION:${escapeIcsText(locationText)}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.join("\r\n")}\r\n`;
}

export function downloadBookingIcs(
  booking: Booking,
  service?: Service | null
): void {
  if (typeof window === "undefined") return;

  const icsContent = buildBookingIcsContent(booking, service);
  const blob = new Blob([icsContent], {
    type: "text/calendar;charset=utf-8",
  });
  const url = window.URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `raghudada-consultation-${booking.bookingReference.toLowerCase()}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    window.URL.revokeObjectURL(url);
  }, 1000);
}

function parseSingleTimeTo24h(raw: string): string | null {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();

  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function parseIstTimingRange(dailyTimingIST: string): {
  startTimeIST: string;
  endTimeIST: string;
} {
  const matches = dailyTimingIST.match(/\d{1,2}:\d{2}(?:\s*(?:AM|PM))?/gi) ?? [];
  const start = matches[0] ? parseSingleTimeTo24h(matches[0]) : null;
  const end = matches[1] ? parseSingleTimeTo24h(matches[1]) : null;

  if (start && end && end > start) {
    return { startTimeIST: start, endTimeIST: end };
  }
  if (start) {
    const [h, m] = start.split(":").map(Number);
    const endMinutes = Math.min(23 * 60 + 30, h * 60 + m + 180);
    const endH = String(Math.floor(endMinutes / 60)).padStart(2, "0");
    const endM = String(endMinutes % 60).padStart(2, "0");
    return { startTimeIST: start, endTimeIST: `${endH}:${endM}` };
  }

  return { startTimeIST: "15:00", endTimeIST: "18:30" };
}

export function buildKathaEventIcsContent(event: KathaEvent): string {
  const { startTimeIST, endTimeIST } = parseIstTimingRange(event.dailyTimingIST);
  const startUtc = istDateTimeToUtc(event.startDateISO, startTimeIST);
  const endUtc = istDateTimeToUtc(event.startDateISO, endTimeIST);

  const startDayMid = istDateTimeToUtc(event.startDateISO, "12:00");
  const endDayMid = istDateTimeToUtc(
    event.endDateISO || event.startDateISO,
    "12:00"
  );
  const daySpan = Math.max(
    1,
    Math.min(
      31,
      Math.round((endDayMid.getTime() - startDayMid.getTime()) / 86_400_000) + 1
    )
  );

  const startStamp = toIcsUtcTimestamp(startUtc.toISOString());
  const endStamp = toIcsUtcTimestamp(endUtc.toISOString());
  const youtubeUrl =
    event.youtubeLiveUrl?.trim() || ACHARYA_PROFILE.socials.youtube;

  const descriptionLines = [
    `Radhe Radhe! ${event.occasionType} by ${ACHARYA_PROFILE.name}.`,
    `Dates: ${event.startDateISO} to ${event.endDateISO || event.startDateISO}`,
    `Daily IST Timing: ${event.dailyTimingIST}`,
    `Language: ${event.language}`,
    event.hostCommittee ? `Host Parivar: ${event.hostCommittee}` : "",
    `Watch Live on YouTube: ${youtubeUrl}`,
    `Official Katha Desk / WhatsApp: ${ACHARYA_PROFILE.kathaContactDisplay}`,
  ].filter(Boolean);

  const locationText = `${event.venueName}, ${event.city}, ${event.stateOrCountry}`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pujya Shree Raghu Dada//Katha & Satsang Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}@pujyashreeraghudada.com`,
    `DTSTAMP:${startStamp}`,
    `DTSTART:${startStamp}`,
    `DTEND:${endStamp}`,
    ...(daySpan > 1 ? [`RRULE:FREQ=DAILY;COUNT=${daySpan}`] : []),
    `SUMMARY:${escapeIcsText(`${event.title} — ${ACHARYA_PROFILE.name}`)}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines.join("\n"))}`,
    `LOCATION:${escapeIcsText(locationText)}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.join("\r\n")}\r\n`;
}

export function downloadKathaEventIcs(event: KathaEvent): void {
  if (typeof window === "undefined") return;

  const icsContent = buildKathaEventIcsContent(event);
  const blob = new Blob([icsContent], {
    type: "text/calendar;charset=utf-8",
  });
  const url = window.URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `raghudada-katha-${event.startDateISO}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    window.URL.revokeObjectURL(url);
  }, 1000);
}
