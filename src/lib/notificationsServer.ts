import { formatMoney } from "./currency";
import { siteConfig } from "./siteConfig";
import {
  ANCHOR_TIMEZONE,
  formatReadableDateInTimezone,
  getTimezoneShortCode,
  isIndiaTimezone,
} from "./timezone";
import type {
  Booking,
  DeliveryMode,
  Payment,
  Service,
  ServiceInquiry,
  ServiceInquiryIntent,
} from "./types";

export interface EmailSendResult {
  sent: boolean;
  skipped?: boolean;
  id?: string;
}

const WHATSAPP_DESK_URL = "https://wa.me/916355580770";

const MODE_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video (Google Meet / WhatsApp Video)",
  online_audio: "Online Audio Consultation",
  in_person_temple: "In-Person Consultation",
  in_person_residence: "In-Person Residence / Site Visit",
  on_site_katha: "On-Site Katha",
};

const INTENT_LABELS: Record<ServiceInquiryIntent, string> = {
  pooja: "Pooja & Vidhi",
  "e-pooja": "Live NRI E-Pooja",
  katha: "Shrimad Bhagwat Katha",
  general: "General Seva Inquiry",
};

function getResendApiKey(): string {
  return (process.env.RESEND_API_KEY ?? "").trim();
}

export function isEmailConfigured(): boolean {
  return Boolean(getResendApiKey());
}

export function getDeskNotificationEmail(): string | null {
  const email = (process.env.DESK_NOTIFICATION_EMAIL ?? "").trim();
  return email || null;
}

function getFromEmail(): string {
  return (
    (process.env.RESEND_FROM_EMAIL ?? "").trim() ||
    "Pujya Shree Raghu Dada Desk <desk@pujyashreeraghudada.com>"
  );
}

/**
 * Escapes HTML special characters in user-supplied fields before embedding
 * into transactional email templates.
 */
export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatTimeRange(
  startUtc: string,
  endUtc: string,
  timeZone: string
): string {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const start = fmt.format(new Date(startUtc)).replace(/\s+/g, " ").trim();
  const end = fmt.format(new Date(endUtc)).replace(/\s+/g, " ").trim();
  const code = getTimezoneShortCode(timeZone, new Date(startUtc));
  return `${start} – ${end} ${code}`;
}

function wrapEmailHtml(params: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body style="margin:0;padding:24px 12px;background-color:#FAF6F0;color:#231B15;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#F3ECE1;border:1px solid #E2D5C1;border-radius:14px;overflow:hidden;">
      <tr>
        <td style="background-color:#7A1C1C;padding:18px 24px;color:#FAF6F0;">
          <p style="margin:0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#F3ECE1;">
            ${escapeHtml(params.eyebrow)}
          </p>
          <p style="margin:6px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:600;line-height:1.25;color:#FAF6F0;">
            ${escapeHtml(siteConfig.brandName)}
          </p>
        </td>
      </tr>
      <tr>
        <td style="height:3px;background-color:#C88A2B;font-size:0;line-height:0;">&nbsp;</td>
      </tr>
      <tr>
        <td style="padding:26px 24px 20px;background-color:#FAF6F0;">
          <h1 style="margin:0 0 14px;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:600;line-height:1.3;color:#231B15;">
            ${escapeHtml(params.heading)}
          </h1>
          ${params.bodyHtml}
          <hr style="border:none;border-top:1px solid #E2D5C1;margin:22px 0 16px;" />
          <p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:15px;font-weight:600;color:#7A1C1C;">
            Radhe Radhe &bull; Jay Dwarkadhish
          </p>
          <p style="margin:0;font-size:13px;line-height:1.5;color:#5C4E44;">
            Official Seva &amp; Katha Desk:
            <a href="${WHATSAPP_DESK_URL}" style="color:#7A1C1C;font-weight:600;text-decoration:underline;">
              WhatsApp ${escapeHtml(siteConfig.deskPhoneDisplay)}
            </a>
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 24px;background-color:#F3ECE1;border-top:1px solid #E2D5C1;font-size:12px;color:#5C4E44;">
          ${escapeHtml(siteConfig.lineage)} &bull;
          <a href="${escapeHtml(siteConfig.siteUrl)}" style="color:#5C4E44;text-decoration:underline;">
            ${escapeHtml(siteConfig.siteUrl)}
          </a>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function detailRow(label: string, value: string): string {
  return `<tr>
    <td style="padding:7px 0;font-size:13px;color:#5C4E44;vertical-align:top;width:145px;">${escapeHtml(label)}</td>
    <td style="padding:7px 0;font-size:14px;font-weight:600;color:#231B15;vertical-align:top;">${escapeHtml(value)}</td>
  </tr>`;
}

async function sendResendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  const apiKey = getResendApiKey();
  if (!apiKey) {
    console.info(
      `[Email Skipped] RESEND_API_KEY not configured — "${params.subject}" -> ${params.to}`
    );
    return { sent: false, skipped: true };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: getFromEmail(),
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    if (!response.ok) {
      console.error(
        `[Email Error] Resend returned HTTP ${response.status} for "${params.subject}"`
      );
      return { sent: false, skipped: false };
    }

    const json = (await response.json()) as { id?: string };
    return { sent: true, id: json.id };
  } catch (err) {
    console.error(`[Email Error] Failed sending "${params.subject}":`, err);
    return { sent: false, skipped: false };
  }
}

export async function sendBookingConfirmationEmails(params: {
  booking: Booking;
  service: Service;
  payment?: Payment;
}): Promise<{ devotee: EmailSendResult; desk?: EmailSendResult }> {
  const { booking, service, payment } = params;

  const visitorTz = booking.slot.clientTimezone || ANCHOR_TIMEZONE;
  const showDualZone = !isIndiaTimezone(visitorTz);

  const visitorDate = formatReadableDateInTimezone(
    new Date(booking.slot.startTimeUtc),
    visitorTz
  );
  const visitorTime = formatTimeRange(
    booking.slot.startTimeUtc,
    booking.slot.endTimeUtc,
    visitorTz
  );
  const istDate = formatReadableDateInTimezone(
    new Date(booking.slot.startTimeUtc),
    ANCHOR_TIMEZONE
  );
  const istTime = formatTimeRange(
    booking.slot.startTimeUtc,
    booking.slot.endTimeUtc,
    ANCHOR_TIMEZONE
  );

  const paidAmountText = formatMoney(payment?.amount ?? booking.quotedAmount);
  const modeLabel = MODE_LABELS[booking.deliveryMode] ?? booking.deliveryMode;

  const devoteeSubject = `Booking Confirmed (${booking.bookingReference}) — ${service.title} | Pujya Shree Raghu Dada`;

  const devoteeHtml = wrapEmailHtml({
    eyebrow: "Consultation Confirmed",
    heading: "Your Sacred Consultation Slot Is Confirmed",
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#231B15;">
        Radhe Radhe ${escapeHtml(booking.clientNameSnapshot)}, thank you for booking with ${escapeHtml(siteConfig.brandName)}. Your appointment details are confirmed below:
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #E2D5C1;border-bottom:1px solid #E2D5C1;padding:8px 0;margin-bottom:16px;">
        ${detailRow("Booking Reference", booking.bookingReference)}
        ${detailRow("Service", service.title)}
        ${detailRow("Session Mode", modeLabel)}
        ${detailRow("Date", showDualZone ? `${visitorDate} (${istDate} IST)` : istDate)}
        ${detailRow(
          showDualZone ? "Your Local Time" : "Confirmed Time (IST)",
          showDualZone ? visitorTime : istTime
        )}
        ${showDualZone ? detailRow("IST Reference Time", istTime) : ""}
        ${detailRow("Consultation Fee Paid", paidAmountText)}
      </table>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#5C4E44;">
        Our Seva Desk will share your video link or session reminder on WhatsApp prior to your appointment. Slots may be rescheduled free of charge with at least 12 hours&apos; prior notice.
      </p>
      <a href="${WHATSAPP_DESK_URL}" style="display:inline-block;padding:11px 22px;background-color:#7A1C1C;color:#FAF6F0;font-size:14px;font-weight:600;text-decoration:none;border-radius:999px;">
        Message WhatsApp Desk (${escapeHtml(siteConfig.deskPhoneDisplay)})
      </a>
    `,
  });

  const devoteeText = [
    `Radhe Radhe ${booking.clientNameSnapshot},`,
    ``,
    `Your consultation with ${siteConfig.brandName} is confirmed.`,
    `Booking Reference: ${booking.bookingReference}`,
    `Service: ${service.title}`,
    `Mode: ${modeLabel}`,
    `Date: ${visitorDate}`,
    showDualZone ? `Your Local Time: ${visitorTime}` : `Time (IST): ${istTime}`,
    showDualZone ? `IST Reference: ${istDate} • ${istTime}` : "",
    `Paid Fee: ${paidAmountText}`,
    ``,
    `WhatsApp Desk: ${WHATSAPP_DESK_URL} (${siteConfig.deskPhoneDisplay})`,
    `Radhe Radhe • Jay Dwarkadhish`,
  ]
    .filter(Boolean)
    .join("\n");

  const devoteeResult = await sendResendEmail({
    to: booking.clientEmailSnapshot,
    subject: devoteeSubject,
    html: devoteeHtml,
    text: devoteeText,
  });

  const deskEmail = getDeskNotificationEmail();
  if (!deskEmail) {
    return { devotee: devoteeResult };
  }

  const questions =
    booking.consultationIntake?.primaryQuestions ||
    booking.specialRequests ||
    "None provided";

  const deskSubject = `New Consultation Booking: ${booking.bookingReference} — ${service.title}`;
  const deskHtml = wrapEmailHtml({
    eyebrow: "Desk Alert • Paid Slot",
    heading: `${booking.bookingReference} — ${booking.clientNameSnapshot}`,
    bodyHtml: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #E2D5C1;border-bottom:1px solid #E2D5C1;padding:8px 0;margin-bottom:14px;">
        ${detailRow("Client", booking.clientNameSnapshot)}
        ${detailRow("Email", booking.clientEmailSnapshot)}
        ${detailRow("WhatsApp / Phone", booking.clientPhoneSnapshot)}
        ${detailRow("Service", service.title)}
        ${detailRow("Mode", modeLabel)}
        ${detailRow("IST Schedule", `${istDate} • ${istTime}`)}
        ${showDualZone ? detailRow("Client Local Time", `${visitorDate} • ${visitorTime}`) : ""}
        ${detailRow("Paid Amount", paidAmountText)}
        ${detailRow("Intake Notes", questions)}
      </table>
    `,
  });

  const deskText = [
    `New Consultation Booking: ${booking.bookingReference}`,
    `Client: ${booking.clientNameSnapshot} (${booking.clientEmailSnapshot} / ${booking.clientPhoneSnapshot})`,
    `Service: ${service.title} (${modeLabel})`,
    `IST Schedule: ${istDate} • ${istTime}`,
    `Paid: ${paidAmountText}`,
    `Notes: ${questions}`,
  ].join("\n");

  const deskResult = await sendResendEmail({
    to: deskEmail,
    subject: deskSubject,
    html: deskHtml,
    text: deskText,
  });

  return { devotee: devoteeResult, desk: deskResult };
}

export async function sendBookingRescheduledEmail(params: {
  booking: Booking;
  service: Service | null;
}): Promise<EmailSendResult> {
  const { booking, service } = params;
  const serviceTitle = service?.title ?? booking.serviceTitleSnapshot;
  const visitorTz = booking.slot.clientTimezone || ANCHOR_TIMEZONE;
  const showDualZone = !isIndiaTimezone(visitorTz);

  const visitorDate = formatReadableDateInTimezone(
    new Date(booking.slot.startTimeUtc),
    visitorTz
  );
  const visitorTime = formatTimeRange(
    booking.slot.startTimeUtc,
    booking.slot.endTimeUtc,
    visitorTz
  );
  const istDate = formatReadableDateInTimezone(
    new Date(booking.slot.startTimeUtc),
    ANCHOR_TIMEZONE
  );
  const istTime = formatTimeRange(
    booking.slot.startTimeUtc,
    booking.slot.endTimeUtc,
    ANCHOR_TIMEZONE
  );

  const subject = `Consultation Rescheduled (${booking.bookingReference}) — New IST & Local Time`;

  const html = wrapEmailHtml({
    eyebrow: "Schedule Updated",
    heading: "Your Consultation Time Has Been Updated",
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#231B15;">
        Radhe Radhe ${escapeHtml(booking.clientNameSnapshot)}, your consultation slot (${escapeHtml(booking.bookingReference)}) has been updated as confirmed with our Seva Desk.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #E2D5C1;border-bottom:1px solid #E2D5C1;padding:8px 0;margin-bottom:16px;">
        ${detailRow("Booking Reference", booking.bookingReference)}
        ${detailRow("Service", serviceTitle)}
        ${detailRow("Updated Date", showDualZone ? `${visitorDate} (${istDate} IST)` : istDate)}
        ${detailRow(
          showDualZone ? "New Local Time" : "New IST Time",
          showDualZone ? visitorTime : istTime
        )}
        ${showDualZone ? detailRow("New IST Time", istTime) : ""}
      </table>
      <a href="${WHATSAPP_DESK_URL}" style="display:inline-block;padding:11px 22px;background-color:#7A1C1C;color:#FAF6F0;font-size:14px;font-weight:600;text-decoration:none;border-radius:999px;">
        Message WhatsApp Desk (${escapeHtml(siteConfig.deskPhoneDisplay)})
      </a>
    `,
  });

  const text = [
    `Radhe Radhe ${booking.clientNameSnapshot},`,
    `Your consultation (${booking.bookingReference} — ${serviceTitle}) has been rescheduled.`,
    `Updated IST Time: ${istDate} • ${istTime}`,
    showDualZone ? `Your Local Time: ${visitorDate} • ${visitorTime}` : "",
    `WhatsApp Desk: ${WHATSAPP_DESK_URL} (${siteConfig.deskPhoneDisplay})`,
  ]
    .filter(Boolean)
    .join("\n");

  return sendResendEmail({
    to: booking.clientEmailSnapshot,
    subject,
    html,
    text,
  });
}

export async function sendInquiryReceivedEmails(params: {
  inquiry: ServiceInquiry;
}): Promise<{ devotee: EmailSendResult; desk?: EmailSendResult }> {
  const { inquiry } = params;
  const intentLabel = INTENT_LABELS[inquiry.intent] ?? "Sacred Request";
  const offeringTitle = inquiry.serviceTitle || intentLabel;

  const devoteeSubject = `Sacred Request Received (${inquiry.inquiryReference}) | Pujya Shree Raghu Dada`;

  const devoteeHtml = wrapEmailHtml({
    eyebrow: intentLabel,
    heading: "We Have Received Your Request",
    bodyHtml: `
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#231B15;">
        Radhe Radhe ${escapeHtml(inquiry.fullName)}, thank you for reaching out to ${escapeHtml(siteConfig.brandName)}&apos;s Seva Desk.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #E2D5C1;border-bottom:1px solid #E2D5C1;padding:8px 0;margin-bottom:16px;">
        ${detailRow("Inquiry Reference", inquiry.inquiryReference)}
        ${detailRow("Offering / Track", offeringTitle)}
        ${detailRow("Location", `${inquiry.city}, ${inquiry.country}`)}
        ${inquiry.preferredDateOrMonth ? detailRow("Preferred Dates", inquiry.preferredDateOrMonth) : ""}
      </table>
      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#5C4E44;">
        Because every Vedic Pooja, Live NRI E-Pooja, and Shrimad Bhagwat Katha is personalized, our desk responds within <strong>12–24 hours</strong> to discuss auspicious Muhurat, Vidhi/Samagri details, and Dakshina directly with your family.
      </p>
      <a href="${WHATSAPP_DESK_URL}" style="display:inline-block;padding:11px 22px;background-color:#7A1C1C;color:#FAF6F0;font-size:14px;font-weight:600;text-decoration:none;border-radius:999px;">
        Connect Directly on WhatsApp (${escapeHtml(siteConfig.deskPhoneDisplay)})
      </a>
    `,
  });

  const devoteeText = [
    `Radhe Radhe ${inquiry.fullName},`,
    ``,
    `We have received your request (${inquiry.inquiryReference}) for ${offeringTitle}.`,
    inquiry.preferredDateOrMonth
      ? `Preferred Dates: ${inquiry.preferredDateOrMonth}`
      : "",
    `Our Seva Desk will respond within 12–24 hours to coordinate Muhurat, Samagri, and Dakshina directly.`,
    `WhatsApp Desk: ${WHATSAPP_DESK_URL} (${siteConfig.deskPhoneDisplay})`,
  ]
    .filter(Boolean)
    .join("\n");

  const devoteeResult = await sendResendEmail({
    to: inquiry.email,
    subject: devoteeSubject,
    html: devoteeHtml,
    text: devoteeText,
  });

  const deskEmail = getDeskNotificationEmail();
  if (!deskEmail) {
    return { devotee: devoteeResult };
  }

  const deskSubject = `New ${inquiry.intent.toUpperCase()} Inquiry: ${inquiry.inquiryReference} — ${inquiry.fullName}`;
  const deskHtml = wrapEmailHtml({
    eyebrow: `Desk Alert • ${intentLabel}`,
    heading: `${inquiry.inquiryReference} — ${inquiry.fullName}`,
    bodyHtml: `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #E2D5C1;border-bottom:1px solid #E2D5C1;padding:8px 0;margin-bottom:14px;">
        ${detailRow("Devotee / Host", inquiry.fullName)}
        ${detailRow("Location", `${inquiry.city}, ${inquiry.country}`)}
        ${detailRow("WhatsApp / Phone", inquiry.phoneWhatsApp)}
        ${detailRow("Email", inquiry.email)}
        ${detailRow("Offering", offeringTitle)}
        ${inquiry.preferredDateOrMonth ? detailRow("Preferred Dates", inquiry.preferredDateOrMonth) : ""}
        ${detailRow("Details & Gotra", inquiry.familyGotraOrNotes)}
      </table>
    `,
  });

  const deskText = [
    `New ${inquiry.intent.toUpperCase()} Inquiry: ${inquiry.inquiryReference}`,
    `Devotee: ${inquiry.fullName}`,
    `Location: ${inquiry.city}, ${inquiry.country}`,
    `WhatsApp: ${inquiry.phoneWhatsApp} | Email: ${inquiry.email}`,
    `Offering: ${offeringTitle}`,
    inquiry.preferredDateOrMonth
      ? `Preferred Dates: ${inquiry.preferredDateOrMonth}`
      : "",
    `Notes: ${inquiry.familyGotraOrNotes}`,
  ]
    .filter(Boolean)
    .join("\n");

  const deskResult = await sendResendEmail({
    to: deskEmail,
    subject: deskSubject,
    html: deskHtml,
    text: deskText,
  });

  return { devotee: devoteeResult, desk: deskResult };
}
