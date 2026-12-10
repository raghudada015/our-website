"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { formatMoney } from "@/lib/currency";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { generateSlotsForDate } from "@/lib/slotEngine";
import {
  ANCHOR_TIMEZONE,
  formatDateISOInTimezone,
  formatReadableDateInTimezone,
  istDateTimeToUtc,
} from "@/lib/timezone";
import type {
  Booking,
  CurrencyCode,
  DeliveryMode,
  DevoteeLanguage,
  Payment,
} from "@/lib/types";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";

interface NewDeskBookingDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const MODE_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video",
  online_audio: "Online Audio",
  in_person_temple: "In-Person (Mandir)",
  in_person_residence: "In-Person (Home)",
  on_site_katha: "On-Site",
};

const PAYMENT_METHOD_OPTIONS = [
  "Desk / UPI Transfer",
  "Desk / Bank Transfer",
  "Desk / Cash",
  "Pending Link",
] as const;

function buildWhatsAppConfirmationHref(
  booking: Booking,
  serviceTitle: string
): string {
  const digits = booking.clientPhoneSnapshot.replace(/\D/g, "");
  const dateLabel = formatReadableDateInTimezone(
    new Date(booking.slot.startTimeUtc),
    ANCHOR_TIMEZONE
  );
  const startClock = new Intl.DateTimeFormat("en-US", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(booking.slot.startTimeUtc));
  const endClock = new Intl.DateTimeFormat("en-US", {
    timeZone: ANCHOR_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(booking.slot.endTimeUtc));

  const lines = [
    `Radhe Radhe ${booking.clientNameSnapshot}ji,`,
    `Your consultation with ${ACHARYA_PROFILE.name} is logged.`,
    `Ref: ${booking.bookingReference}`,
    `Service: ${serviceTitle}`,
    `Schedule: ${dateLabel}, ${startClock} – ${endClock} IST`,
    `Fee: ${formatMoney(booking.quotedAmount)} (${booking.paymentStatus === "captured" ? "Paid" : "Pending"})`,
    `Jay Dwarkadhish — ${ACHARYA_PROFILE.kathaContactDisplay}`,
  ];

  const base = digits ? `https://wa.me/${digits}` : ACHARYA_PROFILE.whatsappUrl;
  return `${base}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function NewDeskBookingFormBody({ onClose }: { onClose: () => void }) {
  const {
    services,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    ingestServerBooking,
  } = useAppStore();
  const { clientSessionTimestamp } = usePreferences();

  useDrawerBehavior(true, onClose);

  const fixedServices = useMemo(
    () =>
      services
        .filter(
          (item) =>
            item.isActive &&
            item.bookingMode === "fixed-slot" &&
            Boolean(item.pricing)
        )
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [services]
  );

  const initialDateISO = useMemo(() => {
    const baseDate = clientSessionTimestamp
      ? new Date(clientSessionTimestamp)
      : new Date();
    return formatDateISOInTimezone(baseDate, ANCHOR_TIMEZONE);
  }, [clientSessionTimestamp]);

  const [serviceId, setServiceId] = useState<string>(
    () => fixedServices[0]?.id ?? ""
  );
  const [dateISO, setDateISO] = useState<string>(() => initialDateISO);
  const [selectedMode, setSelectedMode] = useState<DeliveryMode>(
    () => fixedServices[0]?.deliveryModes[0] ?? "online_video"
  );
  const [startTimeIST, setStartTimeIST] = useState<string>("");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [paymentStatus, setPaymentStatus] = useState<"paid" | "pending">(
    "paid"
  );
  const [paymentMethod, setPaymentMethod] = useState<string>(
    PAYMENT_METHOD_OPTIONS[0]
  );
  const [fullName, setFullName] = useState<string>("");
  const [phoneWhatsApp, setPhoneWhatsApp] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [country, setCountry] = useState<string>("India");
  const [preferredLanguage, setPreferredLanguage] =
    useState<DevoteeLanguage>("en");
  const [intakeNotes, setIntakeNotes] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  const selectedService = useMemo(
    () =>
      fixedServices.find((item) => item.id === serviceId) ??
      fixedServices[0] ??
      null,
    [fixedServices, serviceId]
  );

  const activeMode = useMemo<DeliveryMode>(() => {
    if (!selectedService) return "online_video";
    return selectedService.deliveryModes.includes(selectedMode)
      ? selectedMode
      : selectedService.deliveryModes[0] ?? "online_video";
  }, [selectedService, selectedMode]);

  const nowDate = useMemo(
    () =>
      clientSessionTimestamp
        ? new Date(clientSessionTimestamp)
        : new Date("2026-12-09T09:00:00Z"),
    [clientSessionTimestamp]
  );

  const dateSlotsResult = useMemo(() => {
    if (!selectedService || !dateISO) return null;
    return generateSlotsForDate({
      dateISO,
      service: selectedService,
      visitorTimeZone: ANCHOR_TIMEZONE,
      availabilityRules,
      overrides,
      blockedRanges,
      existingBookings: bookings,
      bufferMinutes: selectedService.bufferAfterMinutes ?? 15,
      deliveryMode: activeMode,
      now: nowDate,
    });
  }, [
    selectedService,
    dateISO,
    availabilityRules,
    overrides,
    blockedRanges,
    bookings,
    activeMode,
    nowDate,
  ]);

  const availableSlots = useMemo(
    () =>
      (dateSlotsResult?.slots ?? []).filter((slot) => slot.isAvailable),
    [dateSlotsResult]
  );

  const feeMinor = selectedService?.pricing
    ? currency === "USD"
      ? selectedService.pricing.usdMinor
      : selectedService.pricing.inrMinor
    : 0;

  const handleServiceChange = (nextServiceId: string) => {
    setServiceId(nextServiceId);
    setStartTimeIST("");
    setErrorMsg(null);
    const nextSvc = fixedServices.find((item) => item.id === nextServiceId);
    if (nextSvc && nextSvc.deliveryModes[0]) {
      setSelectedMode(nextSvc.deliveryModes[0]);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!selectedService) {
      setErrorMsg("No active Astrology or Vastu consultation service found.");
      return;
    }
    if (!dateISO || !startTimeIST) {
      setErrorMsg("Please select an open IST date and time slot.");
      return;
    }
    if (!fullName.trim() || !phoneWhatsApp.trim()) {
      setErrorMsg("Devotee full name and WhatsApp / phone number are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          consultationMode: activeMode,
          dateISO,
          startTimeIST,
          currency,
          paymentStatus,
          paymentMethod,
          fullName: fullName.trim(),
          phoneWhatsApp: phoneWhatsApp.trim(),
          email: email.trim() || undefined,
          city: city.trim() || undefined,
          country: country.trim() || "India",
          preferredLanguage,
          intakeNotes: intakeNotes.trim() || undefined,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        booking?: Booking;
        payment?: Payment;
      };

      if (!response.ok || !payload.ok || !payload.booking || !payload.payment) {
        setErrorMsg(
          payload.error ?? "Unable to log consultation booking. Please try again."
        );
        return;
      }

      ingestServerBooking(payload.booking, payload.payment);
      setCreatedBooking(payload.booking);
    } catch {
      setErrorMsg("Network error while logging consultation booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-desk-booking-heading"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
      />

      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-border-subtle bg-[#FAF6F0]">
        {/* Sticky Drawer Header */}
        <header className="flex items-center justify-between gap-3 border-b border-border-subtle bg-parchment/80 px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
              DESK BOOKING • ASTROLOGY &amp; VASTU ONLY
            </p>
            <h2
              id="new-desk-booking-heading"
              className="mt-0.5 font-display text-xl font-semibold text-ink"
            >
              Log Manual Consultation Slot
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking drawer"
            className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-4 text-xs font-semibold text-ink hover:border-marigold"
          >
            Close
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {createdBooking ? (
            <div className="space-y-5 border border-border-subtle bg-parchment/70 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1B4332]">
                  Consultation Logged
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-ink">
                  Reference: {createdBooking.bookingReference}
                </h3>
                <p className="mt-1 text-sm text-umber">
                  {createdBooking.serviceTitleSnapshot} •{" "}
                  {formatMoney(createdBooking.quotedAmount)} (
                  {createdBooking.paymentStatus === "captured"
                    ? "Paid"
                    : "Pending"}
                  )
                </p>
              </div>

              <div className="border-t border-border-subtle pt-4 text-sm text-ink space-y-1">
                <p>
                  <span className="font-semibold">Devotee:</span>{" "}
                  {createdBooking.clientNameSnapshot}
                </p>
                <p>
                  <span className="font-semibold">WhatsApp / Phone:</span>{" "}
                  {createdBooking.clientPhoneSnapshot}
                </p>
                <p>
                  <span className="font-semibold">Date (IST):</span>{" "}
                  {formatReadableDateInTimezone(
                    istDateTimeToUtc(createdBooking.slot.dateAnchor, "12:00"),
                    ANCHOR_TIMEZONE
                  )}
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <a
                  href={buildWhatsAppConfirmationHref(
                    createdBooking,
                    createdBooking.serviceTitleSnapshot
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center border border-kumkum bg-kumkum px-4 py-2 text-xs font-semibold text-ivory hover:bg-[#611515]"
                >
                  Send Confirmation on WhatsApp ↗
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-5 py-2 text-xs font-semibold text-ink hover:border-marigold"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMsg ? (
                <div
                  role="alert"
                  className="border border-kumkum/35 bg-kumkum/10 px-4 py-3 text-xs text-kumkum"
                >
                  {errorMsg}
                </div>
              ) : null}

              {/* 1. Service & Consultation Mode */}
              <div className="space-y-4 border border-border-subtle bg-parchment/60 p-4">
                <div>
                  <label
                    htmlFor="desk-booking-service"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                  >
                    Fixed-Slot Service (Astrology &amp; Vastu) *
                  </label>
                  <select
                    id="desk-booking-service"
                    value={selectedService?.id ?? ""}
                    onChange={(e) => handleServiceChange(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                  >
                    {fixedServices.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} ({item.durationMinutes} min)
                      </option>
                    ))}
                  </select>
                </div>

                {selectedService ? (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-umber">
                      Consultation Mode
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {selectedService.deliveryModes.map((mode) => {
                        const active = activeMode === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => {
                              setSelectedMode(mode);
                              setStartTimeIST("");
                            }}
                            className={`inline-flex min-h-[44px] items-center justify-center border px-3.5 py-2 text-xs font-semibold transition-colors ${
                              active
                                ? "border-kumkum bg-kumkum text-ivory"
                                : "border-border-subtle bg-[#FAF6F0] text-ink hover:border-marigold"
                            }`}
                          >
                            {MODE_LABELS[mode]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* 2. IST Date & Live Open Slot Picker */}
              <div className="space-y-4 border border-border-subtle bg-parchment/60 p-4">
                <div>
                  <label
                    htmlFor="desk-booking-date"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                  >
                    Date (IST — Asia/Kolkata) *
                  </label>
                  <input
                    id="desk-booking-date"
                    type="date"
                    required
                    value={dateISO}
                    onChange={(e) => {
                      setDateISO(e.target.value);
                      setStartTimeIST("");
                      setErrorMsg(null);
                    }}
                    className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-umber">
                    Open IST Time Slots *
                  </p>
                  {dateSlotsResult?.unavailableReason ? (
                    <div className="mt-2 border border-marigold/50 bg-[#FAF6F0] px-3.5 py-3 text-xs text-umber">
                      {dateSlotsResult.unavailableReason}
                    </div>
                  ) : availableSlots.length === 0 ? (
                    <div className="mt-2 border border-border-subtle bg-[#FAF6F0] px-3.5 py-3 text-xs text-umber">
                      No open IST slots remaining on this date. Pick another
                      date above.
                    </div>
                  ) : (
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {availableSlots.map((slot) => {
                        const slotStartIST = slot.startTimeIST ?? "";
                        const isSelected = Boolean(
                          slotStartIST && startTimeIST === slotStartIST
                        );
                        return (
                          <button
                            key={slot.startTimeUtc}
                            type="button"
                            onClick={() => setStartTimeIST(slotStartIST)}
                            className={`inline-flex min-h-[44px] items-center justify-center border px-2.5 py-2 text-xs font-semibold transition-colors ${
                              isSelected
                                ? "border-kumkum bg-kumkum text-ivory"
                                : "border-border-subtle bg-[#FAF6F0] text-ink hover:border-marigold"
                            }`}
                          >
                            {slotStartIST} – {slot.endTimeIST} IST
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Devotee & Desk Payment Details */}
              <div className="space-y-4 border border-border-subtle bg-parchment/60 p-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="desk-booking-name"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      Devotee Full Name *
                    </label>
                    <input
                      id="desk-booking-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Rameshbhai Patel"
                      className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="desk-booking-phone"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      WhatsApp / Phone *
                    </label>
                    <input
                      id="desk-booking-phone"
                      type="tel"
                      required
                      value={phoneWhatsApp}
                      onChange={(e) => setPhoneWhatsApp(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="desk-booking-email"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="desk-booking-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="desk-booking-city"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      City
                    </label>
                    <input
                      id="desk-booking-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Ahmedabad"
                      className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="desk-booking-country"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      Country
                    </label>
                    <input
                      id="desk-booking-country"
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="India"
                      className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="desk-booking-lang"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      Language
                    </label>
                    <select
                      id="desk-booking-lang"
                      value={preferredLanguage}
                      onChange={(e) =>
                        setPreferredLanguage(e.target.value as DevoteeLanguage)
                      }
                      className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    >
                      <option value="en">English</option>
                      <option value="gu">Gujarati</option>
                      <option value="hi">Hindi</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="desk-booking-currency"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      Currency &amp; Fee
                    </label>
                    <select
                      id="desk-booking-currency"
                      value={currency}
                      onChange={(e) =>
                        setCurrency(e.target.value as CurrencyCode)
                      }
                      className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    >
                      <option value="INR">
                        INR —{" "}
                        {selectedService?.pricing
                          ? formatMoney({
                              amountMinor: selectedService.pricing.inrMinor,
                              currency: "INR",
                            })
                          : "₹0"}
                      </option>
                      <option value="USD">
                        USD —{" "}
                        {selectedService?.pricing
                          ? formatMoney({
                              amountMinor: selectedService.pricing.usdMinor,
                              currency: "USD",
                            })
                          : "$0"}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="desk-booking-pay-status"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      Payment Status
                    </label>
                    <select
                      id="desk-booking-pay-status"
                      value={paymentStatus}
                      onChange={(e) =>
                        setPaymentStatus(e.target.value as "paid" | "pending")
                      }
                      className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    >
                      <option value="paid">Paid at Desk / UPI</option>
                      <option value="pending">Pending Payment</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="desk-booking-pay-method"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      Payment Method
                    </label>
                    <select
                      id="desk-booking-pay-method"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                    >
                      {PAYMENT_METHOD_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="desk-booking-notes"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                    >
                      Birth Details / Vastu / Desk Notes
                    </label>
                    <textarea
                      id="desk-booking-notes"
                      rows={3}
                      value={intakeNotes}
                      onChange={(e) => setIntakeNotes(e.target.value)}
                      placeholder="DOB, time, birthplace, property direction, or caller's key questions..."
                      className="mt-1.5 w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2.5 text-base leading-relaxed text-ink focus:border-kumkum focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-medium text-umber">
                  Authoritative Fee:{" "}
                  <span className="font-semibold text-kumkum">
                    {formatMoney({ amountMinor: feeMinor, currency })}
                  </span>
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-ink hover:border-marigold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !startTimeIST}
                    className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515] disabled:opacity-55"
                  >
                    {isSubmitting ? "Saving Slot..." : "Confirm Desk Booking"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function NewDeskBookingDrawer({
  isOpen,
  onClose,
}: NewDeskBookingDrawerProps) {
  if (!isOpen) return null;
  return <NewDeskBookingFormBody onClose={onClose} />;
}
