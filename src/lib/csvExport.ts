/**
 * RFC-4180 UTF-8 CSV Export Helper
 * Platform: Pujya Shree Raghu Dada
 *
 * Prepends UTF-8 BOM (\uFEFF) so Microsoft Excel and Google Sheets render
 * Gujarati and Hindi devotee names cleanly without encoding issues.
 */

import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  formatReadableDateInTimezone,
} from "./timezone";
import type {
  Booking,
  Client,
  DeliveryMode,
  Payment,
  PaymentStatus,
  Service,
  ServiceCategory,
  ServiceInquiry,
  ServiceInquiryIntent,
  ServiceInquiryStatus,
} from "./types";

const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  vedic_astrology: "Vedic Astrology",
  muhurat_vastu: "Vastu & Muhurat",
  online_pooja: "Live NRI E-Pooja",
  in_person_vidhi: "In-Person Pooja & Vidhi",
  bhagwat_katha: "Shrimad Bhagwat Katha",
};

const MODE_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video",
  online_audio: "Online Audio",
  in_person_temple: "In-Person (Mandir)",
  in_person_residence: "In-Person (Residence)",
  on_site_katha: "On-Site Katha",
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  pending: "Pending",
  authorized: "Authorized",
  captured: "Paid",
  failed: "Failed",
  refund_pending: "Refund Pending",
  refunded: "Refunded",
  partially_refunded: "Partially Refunded",
};

const INTENT_LABELS: Record<ServiceInquiryIntent, string> = {
  pooja: "Pooja & Vidhi",
  "e-pooja": "Live NRI E-Pooja",
  katha: "Shrimad Bhagwat Katha",
  general: "General Inquiry",
};

const INQUIRY_STATUS_LABELS: Record<ServiceInquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  finalized: "Finalized",
  archived: "Archived",
};

function formatCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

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

export function buildCsvContent(
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): string {
  const headerLine = headers.map(formatCsvCell).join(",");
  const dataLines = rows.map((row) => row.map(formatCsvCell).join(","));
  return `\uFEFF${[headerLine, ...dataLines].join("\r\n")}\r\n`;
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): void {
  if (typeof window === "undefined") return;

  const content = buildCsvContent(headers, rows);
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    window.URL.revokeObjectURL(url);
  }, 1000);
}

export function exportConsultationsLedgerCsv(params: {
  bookings: Booking[];
  payments: Payment[];
  services: Service[];
  clients?: Client[];
  filename?: string;
}): void {
  const { bookings, payments, services, clients = [], filename } = params;

  const serviceById = new Map(services.map((s) => [s.id, s]));
  const clientById = new Map(clients.map((c) => [c.id, c]));
  const paymentById = new Map(payments.map((p) => [p.id, p]));
  const paymentByBookingId = new Map(payments.map((p) => [p.bookingId, p]));

  const consultationBookings = bookings
    .filter((b) => b.serviceKind === "consultation")
    .sort((a, b) => b.slot.startTimeUtc.localeCompare(a.slot.startTimeUtc));

  const headers = [
    "Booking Ref",
    "Date (IST)",
    "Time (IST)",
    "Devotee Name",
    "City",
    "Country",
    "Service",
    "Category",
    "Mode",
    "Currency",
    "Amount",
    "Payment Status",
    "Payment Method",
    "Payment Ref",
  ];

  const rows = consultationBookings.map((booking) => {
    const service = serviceById.get(booking.serviceId);
    const client = clientById.get(booking.clientId);
    const payment =
      (booking.paymentId ? paymentById.get(booking.paymentId) : undefined) ??
      paymentByBookingId.get(booking.id);

    const money = payment?.amount ?? booking.quotedAmount;
    const majorAmount =
      money.amountMinor % 100 === 0
        ? Math.round(money.amountMinor / 100)
        : Number((money.amountMinor / 100).toFixed(2));

    const istDate = formatReadableDateInTimezone(
      new Date(booking.slot.startTimeUtc),
      ANCHOR_TIMEZONE
    );
    const istTime = `${formatIstClock(
      booking.slot.startTimeUtc
    )} – ${formatIstClock(booking.slot.endTimeUtc)} IST`;

    const methodText =
      payment?.metadata?.deskMethod ||
      [payment?.gateway, payment?.method].filter(Boolean).join(" • ") ||
      "Desk / Online";

    return [
      booking.bookingReference,
      istDate,
      istTime,
      booking.clientNameSnapshot,
      client?.city ?? booking.consultationIntake?.birthDetails.placeOfBirth ?? "",
      client?.country ?? "",
      service?.title ?? booking.serviceTitleSnapshot,
      service ? CATEGORY_LABELS[service.category] : "Astrology / Vastu",
      MODE_LABELS[booking.deliveryMode] ?? booking.deliveryMode,
      money.currency,
      majorAmount,
      PAYMENT_STATUS_LABELS[payment?.status ?? booking.paymentStatus] ??
        booking.paymentStatus,
      methodText,
      payment?.receiptNumber ?? payment?.id ?? "",
    ];
  });

  const todayIst = formatDateISOInTimezone(new Date(), ANCHOR_TIMEZONE);
  downloadCsvFile(
    filename || `raghudada-consultations-ledger-${todayIst}.csv`,
    headers,
    rows
  );
}

export function exportSacredInquiriesCsv(params: {
  inquiries: ServiceInquiry[];
  filename?: string;
}): void {
  const { inquiries, filename } = params;

  const sortedInquiries = [...inquiries].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  // Business Rule: Strictly zero numeric price or currency columns in Sacred Inquiries Register
  const headers = [
    "Inquiry Ref",
    "Submitted Date",
    "Sacred Intent",
    "Ceremony / Katha Title",
    "Devotee Name",
    "WhatsApp / Phone",
    "Email",
    "City",
    "Country",
    "Preferred Date / Month",
    "Status",
  ];

  const rows = sortedInquiries.map((inquiry) => [
    inquiry.inquiryReference,
    formatReadableDateInTimezone(new Date(inquiry.createdAt), ANCHOR_TIMEZONE),
    INTENT_LABELS[inquiry.intent] ?? inquiry.intent,
    inquiry.serviceTitle ?? INTENT_LABELS[inquiry.intent],
    inquiry.fullName,
    inquiry.phoneWhatsApp,
    inquiry.email,
    inquiry.city,
    inquiry.country,
    inquiry.preferredDateOrMonth ?? "",
    INQUIRY_STATUS_LABELS[inquiry.status] ?? inquiry.status,
  ]);

  const todayIst = formatDateISOInTimezone(new Date(), ANCHOR_TIMEZONE);
  downloadCsvFile(
    filename || `raghudada-sacred-inquiries-${todayIst}.csv`,
    headers,
    rows
  );
}
