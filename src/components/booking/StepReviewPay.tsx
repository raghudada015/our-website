"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { SacredTabPill } from "@/components/ui/MotionPrimitives";
import {
  formatServicePriceLabel,
  getConsultationSessionLabel,
} from "@/lib/currency";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import {
  openRazorpayCheckout,
  RazorpayCheckoutError,
} from "@/lib/razorpayClient";
import type {
  Booking,
  ComputedSlot,
  DeliveryMode,
  DevoteeLanguage,
  Payment,
  PaymentMethod,
  Service,
} from "@/lib/types";
import type { BookingIntakeFormState } from "./StepIntakeForm";

interface StepReviewPayProps {
  service: Service;
  deliveryMode: DeliveryMode;
  slot: ComputedSlot;
  intakeData: BookingIntakeFormState;
  onEditStep: (step: 1 | 2 | 3) => void;
  onBack: () => void;
  onConfirmed: (booking: Booking, payment: Payment) => void;
}

type CheckoutFeedbackState = {
  kind:
    | "dismissed"
    | "payment_failed"
    | "slot_conflict"
    | "international_disabled";
  title: string;
  message: string;
} | null;

const MODE_LABELS: Record<DeliveryMode, string> = {
  online_video: "Online Video (Google Meet / WhatsApp)",
  online_audio: "Online Audio Call",
  in_person_temple: "In-Person Consultation",
  in_person_residence: "In-Person Residence / Site Visit",
  on_site_katha: "On-Site Event",
};

const LANGUAGE_LABELS: Record<DevoteeLanguage, string> = {
  en: "English",
  gu: "Gujarati",
  hi: "Hindi",
};

const INR_METHODS: ReadonlyArray<{
  id: Extract<PaymentMethod, "upi" | "card">;
  title: string;
  subtitle: string;
}> = [
  {
    id: "upi",
    title: "Instant UPI",
    subtitle: "Instant UPI • GPay, PhonePe, Paytm, BHIM",
  },
  {
    id: "card",
    title: "Cards & NetBanking",
    subtitle: "Debit / Credit Cards & NetBanking via Razorpay",
  },
];

const USD_METHODS: ReadonlyArray<{
  id: Extract<PaymentMethod, "card" | "apple_pay">;
  title: string;
  subtitle: string;
}> = [
  {
    id: "card",
    title: "International Card (USD)",
    subtitle: "International Visa / Mastercard (USD) via Razorpay",
  },
  {
    id: "apple_pay",
    title: "Express Wallet / Card (USD)",
    subtitle: "International Visa / Mastercard & Digital Wallets via Razorpay",
  },
];

export function StepReviewPay({
  service,
  deliveryMode,
  slot,
  intakeData,
  onEditStep,
  onBack,
  onConfirmed,
}: StepReviewPayProps) {
  const {
    ingestServerBooking,
    preferredCurrency: currency,
    setPreferredCurrency: setCurrency,
  } = useAppStore();
  const { timeZone, setCurrency: setPrefCurrency } = usePreferences();

  const handleRegionCurrencyChange = (nextCurrency: "INR" | "USD") => {
    setCurrency(nextCurrency);
    setPrefCurrency(nextCurrency);
  };

  const [inrMethod, setInrMethod] = useState<"upi" | "card">("upi");
  const [usdMethod, setUsdMethod] = useState<"card" | "apple_pay">("card");
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  const [policyError, setPolicyError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentsMode, setPaymentsMode] = useState<
    "live" | "test" | "demo" | null
  >(null);
  const [checkoutFeedback, setCheckoutFeedback] =
    useState<CheckoutFeedbackState>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/health", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            checks?: { paymentsMode?: "live" | "test" | "demo" };
          } | null
        ) => {
          if (!cancelled && data?.checks?.paymentsMode) {
            setPaymentsMode(data.checks.paymentsMode);
          }
        }
      )
      .catch(() => {
        // Ignore transient health lookup failure; checkout falls back cleanly via order API mode
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isIndiaRegion = currency === "INR";
  const isGbpDisplay = currency === "GBP";
  const checkoutCurrency: "INR" | "USD" = isIndiaRegion ? "INR" : "USD";
  const isVastuService = service.category === "muhurat_vastu";
  const formattedFee = formatServicePriceLabel(service, checkoutCurrency);
  const gbpReferenceFee = isGbpDisplay
    ? formatServicePriceLabel(service, "GBP")
    : null;
  const activePaymentMethod = isIndiaRegion ? inrMethod : usdMethod;

  const handleConfirmAndPay = async () => {
    setCheckoutFeedback(null);

    if (!agreedToPolicy) {
      setPolicyError(true);
      if (typeof document !== "undefined") {
        const policyEl = document.getElementById("booking-policy-checkbox");
        if (policyEl) {
          policyEl.scrollIntoView({ behavior: "smooth", block: "center" });
          policyEl.focus({ preventScroll: true });
        }
      }
      return;
    }

    setIsSubmitting(true);

    const cityCountryParts = intakeData.countryCity
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const cityPart =
      cityCountryParts.length > 1
        ? cityCountryParts.slice(0, -1).join(", ")
        : cityCountryParts[0] || "";
    const countryPart =
      cityCountryParts.length > 1
        ? cityCountryParts[cityCountryParts.length - 1]
        : intakeData.countryCity.trim();

    const startTimeIST = slot.startTimeIST ?? "09:00";

    const payloadIntakeData = isVastuService
      ? {
          propertyType: intakeData.vastuPropertyType,
          facingDirection: intakeData.vastuFacingDirection,
          questions: [
            intakeData.vastuPropertyLocation
              ? `Location: ${intakeData.vastuPropertyLocation}`
              : "",
            intakeData.vastuFloorPlanNote
              ? `Floor Plan: ${intakeData.vastuFloorPlanNote}`
              : "",
            intakeData.vastuQuestions || "Vastu Shastra Assessment",
          ]
            .filter(Boolean)
            .join(" | "),
        }
      : {
            birthDate: intakeData.dateOfBirth,
            birthTime: intakeData.isBirthTimeUnknown
              ? undefined
              : intakeData.timeOfBirth || undefined,
            isBirthTimeExact: !intakeData.isBirthTimeUnknown,
            birthPlace: intakeData.placeOfBirth,
            partnerName: intakeData.partnerName || undefined,
            partnerBirthDate: intakeData.partnerDateOfBirth || undefined,
            partnerBirthTime: intakeData.partnerTimeOfBirth || undefined,
            partnerBirthPlace: intakeData.partnerPlaceOfBirth || undefined,
            questions:
              intakeData.astrologyQuestions || "General Jyotish Consultation",
          };

    let activeOrderId: string | null = null;
    let checkoutCompleted = false;

    const releaseActiveHoldInBackground = (orderId: string | null) => {
      if (!orderId) return;
      void fetch("/api/payments/razorpay/release-hold", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ razorpayOrderId: orderId }),
      }).catch(() => {
        // Best-effort cleanup; expired holds release automatically after 10 minutes
      });
    };

    const bookingRequestPayload = {
      serviceId: service.id,
      consultationMode: deliveryMode,
      dateISO: slot.anchorDate,
      startTimeIST,
      currency: checkoutCurrency,
      visitorTimeZone: timeZone,
      fullName: intakeData.fullName,
      email: intakeData.email,
      phoneWhatsApp: intakeData.phoneWhatsApp,
      city: cityPart || intakeData.countryCity.trim(),
      country: countryPart || "India",
      preferredLanguage: intakeData.preferredLanguage,
      paymentMethod: activePaymentMethod,
      intakeData: payloadIntakeData,
    };

    try {
      // Step 1: Initialize Razorpay / Demo Order on server (locks 10-minute slot hold)
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingRequestPayload),
      });

      const orderJson = (await orderRes.json()) as {
        ok?: boolean;
        error?: string;
        code?: string;
        mode?: "live" | "demo";
        keyId?: string | null;
        orderId?: string;
        bookingRef?: string;
        holdExpiresAt?: string | null;
        amountSubunit?: number;
        currency?: "INR" | "USD";
        serviceTitle?: string;
      };

      if (!orderRes.ok || !orderJson.ok || !orderJson.orderId) {
        if (orderJson.code === "INTERNATIONAL_PAYMENTS_DISABLED") {
          setCheckoutFeedback({
            kind: "international_disabled",
            title: "International USD Notice",
            message:
              orderJson.error ||
              "International USD checkout is currently unavailable. Please switch to INR (₹) or contact the desk on WhatsApp.",
          });
        } else {
          setCheckoutFeedback({
            kind: "slot_conflict",
            title:
              orderJson.code === "SLOT_CONFLICT" || orderRes.status === 409
                ? "Slot Unavailable"
                : "Checkout Initialization Issue",
            message:
              orderJson.error ||
              "Unable to reserve your consultation slot right now. Please try again or pick another time.",
          });
        }
        setIsSubmitting(false);
        return;
      }

      activeOrderId = orderJson.orderId;

      // Step 2: Open live Razorpay checkout or synthesize demo payment proof
      let proof: {
        razorpayOrderId: string;
        razorpayPaymentId: string;
        razorpaySignature: string;
      };

      if (orderJson.mode === "live" && orderJson.keyId) {
        proof = await openRazorpayCheckout({
          keyId: orderJson.keyId,
          orderId: orderJson.orderId,
          amountSubunit: orderJson.amountSubunit ?? 0,
          currency: orderJson.currency ?? checkoutCurrency,
          serviceTitle: orderJson.serviceTitle ?? service.title,
          preferredMethod: activePaymentMethod === "upi" ? "upi" : "card",
          notes: {
            bookingRef: orderJson.bookingRef ?? "",
            serviceId: service.id,
            dateISO: slot.anchorDate,
            startTimeIST,
          },
          prefill: {
            name: intakeData.fullName,
            email: intakeData.email,
            contact: intakeData.phoneWhatsApp,
          },
        });
        checkoutCompleted = true;
      } else {
        proof = {
          razorpayOrderId: orderJson.orderId,
          razorpayPaymentId: `pay_demo_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          razorpaySignature: "demo_signature",
        };
      }

      // Step 3: Verify payment signature & promote held booking on server
      const verifyRes = await fetch("/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...bookingRequestPayload,
          razorpayOrderId: proof.razorpayOrderId,
          razorpayPaymentId: proof.razorpayPaymentId,
          razorpaySignature: proof.razorpaySignature,
        }),
      });

      const verifyJson = (await verifyRes.json()) as {
        ok?: boolean;
        error?: string;
        booking?: Booking;
        payment?: Payment;
      };

      if (
        !verifyRes.ok ||
        !verifyJson.ok ||
        !verifyJson.booking ||
        !verifyJson.payment
      ) {
        if (!checkoutCompleted) {
          releaseActiveHoldInBackground(activeOrderId);
        }
        setCheckoutFeedback({
          kind: checkoutCompleted ? "payment_failed" : "slot_conflict",
          title: checkoutCompleted
            ? "Verification Pending"
            : "Unable to Confirm Slot",
          message:
            verifyJson.error ||
            "Unable to verify payment and confirm slot. Please try again.",
        });
        setIsSubmitting(false);
        return;
      }

      checkoutCompleted = true;
      ingestServerBooking(verifyJson.booking, verifyJson.payment);
      setIsSubmitting(false);
      onConfirmed(verifyJson.booking, verifyJson.payment);
    } catch (err) {
      if (activeOrderId && !checkoutCompleted) {
        releaseActiveHoldInBackground(activeOrderId);
      }

      if (err instanceof RazorpayCheckoutError) {
        if (err.code === "MODAL_DISMISSED") {
          setCheckoutFeedback({
            kind: "dismissed",
            title: "Payment Window Closed",
            message:
              "You closed the payment window before completing checkout. No amount was deducted, your slot hold was released cleanly, and all your intake details remain saved below.",
          });
        } else if (err.code === "PAYMENT_FAILED") {
          setCheckoutFeedback({
            kind: "payment_failed",
            title: "Payment Not Completed",
            message: err.message,
          });
        } else {
          setCheckoutFeedback({
            kind: "payment_failed",
            title: "Gateway Initialization Notice",
            message: err.message,
          });
        }
      } else {
        setCheckoutFeedback({
          kind: "slot_conflict",
          title: "Unable to Complete Checkout",
          message:
            err instanceof Error
              ? err.message
              : "Unable to complete checkout right now. Please try again.",
        });
      }
      setIsSubmitting(false);
    }
  };

  const isRecoverableAmber =
    checkoutFeedback?.kind === "dismissed" ||
    checkoutFeedback?.kind === "payment_failed";

  return (
    <div className="space-y-6">
      {/* Calm Recovery / Slot Conflict Banner */}
      {checkoutFeedback ? (
        <div
          role={isRecoverableAmber ? "status" : "alert"}
          className={`rounded-2xl border p-5 ${
            isRecoverableAmber
              ? "border-[#C59B27]/80 bg-[#FBF3DC]"
              : "border-kumkum bg-parchment"
          }`}
        >
          <p
            className={`text-xs font-semibold uppercase tracking-[0.16em] ${
              isRecoverableAmber ? "text-[#8A5A00]" : "text-kumkum"
            }`}
          >
            {checkoutFeedback.title}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink">
            {checkoutFeedback.message}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {checkoutFeedback.kind === "dismissed" ||
            checkoutFeedback.kind === "payment_failed" ? (
              <>
                <button
                  type="button"
                  onClick={() => void handleConfirmAndPay()}
                  disabled={isSubmitting}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
                >
                  Retry Payment
                </button>
                <button
                  type="button"
                  onClick={() => onEditStep(2)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#C59B27]/60 bg-ivory px-5 py-2 text-sm font-semibold text-ink transition-colors hover:border-kumkum"
                >
                  Change Time Slot
                </button>
              </>
            ) : checkoutFeedback.kind === "international_disabled" ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    handleRegionCurrencyChange("INR");
                    setCheckoutFeedback(null);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-5 py-2 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
                >
                  Switch to India (₹ INR)
                </button>
                <a
                  href={ACHARYA_PROFILE.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-strong bg-ivory px-5 py-2 text-sm font-semibold text-ink transition-colors hover:border-marigold"
                >
                  WhatsApp Seva Desk ↗
                </a>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onEditStep(2)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-ivory px-5 py-2 text-sm font-semibold text-kumkum transition-colors hover:border-marigold"
              >
                Choose Another Slot
              </button>
            )}
          </div>
        </div>
      ) : null}

      {/* Review Card */}
      <section
        aria-labelledby="review-details-heading"
        className="temple-card-ivory gold-shimmer-border rounded-2xl p-6"
      >
        <p className="font-ceremonial-eyebrow text-[10px] font-bold text-[#9E3B24]">
          Step 04 • Review &amp; Checkout
        </p>
        <h2
          id="review-details-heading"
          className="mt-1.5 font-display text-2xl font-semibold text-ink"
        >
          Review Your Consultation Summary
        </h2>

        <div className="mt-5 divide-y divide-border-subtle">
          {/* 1. Service & Mode */}
          <div className="flex items-start justify-between gap-4 pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-umber">
                Consultation &amp; Mode
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-ink">
                {service.title}
              </p>
              <p className="mt-0.5 text-sm text-umber">
                {MODE_LABELS[deliveryMode]} •{" "}
                {getConsultationSessionLabel(service, checkoutCurrency)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="inline-flex min-h-[44px] shrink-0 items-center px-2 text-xs font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
            >
              Edit
            </button>
          </div>

          {/* 2. Date & Time */}
          <div className="flex items-start justify-between gap-4 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-umber">
                Selected Date &amp; Time (IST)
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {slot.istDateLabel ?? slot.anchorDate} • {slot.anchorTimeLabel}
              </p>
              {!slot.isSameZone ? (
                <p className="mt-0.5 text-xs text-umber">
                  Local Conversion: {slot.visitorDateLabel ?? slot.clientDate} •{" "}
                  {slot.clientTimeLabel}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="inline-flex min-h-[44px] shrink-0 items-center px-2 text-xs font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
            >
              Edit
            </button>
          </div>

          {/* 3. Client & Birth/Vastu Summary */}
          <div className="flex items-start justify-between gap-4 pt-4">
            <div className="min-w-0 flex-1 space-y-1.5 text-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-umber">
                Devotee &amp; Preparation Details
              </p>
              <p className="font-semibold text-ink">{intakeData.fullName}</p>
              <p className="text-umber">
                {intakeData.email} • {intakeData.phoneWhatsApp}
              </p>
              <p className="text-umber">
                {intakeData.countryCity} • Language:{" "}
                <strong className="font-medium text-ink">
                  {LANGUAGE_LABELS[intakeData.preferredLanguage]}
                </strong>
              </p>

              {isVastuService ? (
                <p className="pt-1 text-xs leading-relaxed text-umber">
                  <strong className="font-semibold text-ink">Property:</strong>{" "}
                  {intakeData.vastuPropertyType} (
                  {intakeData.vastuFacingDirection}) —{" "}
                  {intakeData.vastuPropertyLocation}
                </p>
              ) : (
                <p className="pt-1 text-xs leading-relaxed text-umber">
                  <strong className="font-semibold text-ink">
                    Birth Details:
                  </strong>{" "}
                  {intakeData.dateOfBirth} •{" "}
                  {intakeData.isBirthTimeUnknown
                    ? "Approximate / Prashna"
                    : intakeData.timeOfBirth}{" "}
                  • {intakeData.placeOfBirth}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onEditStep(3)}
              className="inline-flex min-h-[44px] shrink-0 items-center px-2 text-xs font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
            >
              Edit
            </button>
          </div>
        </div>
      </section>

      {/* Payment Method Selector */}
      <section
        aria-labelledby="payment-method-heading"
        className="temple-card-ivory gold-shimmer-border rounded-2xl p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="payment-method-heading"
              className="font-display text-2xl font-semibold text-ink"
            >
              Select Payment Method
            </h2>
            <p className="mt-0.5 text-xs text-umber sm:text-sm">
              Track:{" "}
              <strong className="font-semibold text-ink">
                {isIndiaRegion
                  ? "India (₹ INR)"
                  : isGbpDisplay
                    ? `Overseas NRI (${gbpReferenceFee} GBP ref • Billed USD)`
                    : "Overseas NRI ($ USD)"}
              </strong>{" "}
              • Total:{" "}
              <strong className="font-display text-lg font-bold tabular-sacred text-[#9E3B24]">
                {formattedFee}
              </strong>
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Checkout region currency"
            className="inline-flex self-start rounded-full border border-[#C59B27]/50 bg-[#1A120E] p-1 sm:self-auto"
          >
            <SacredTabPill
              layoutId="booking-step4-currency-pill"
              isActive={isIndiaRegion}
              onClick={() => handleRegionCurrencyChange("INR")}
              activeBgClassName="border border-[#F0D278]/70 bg-[#9E3B24] shadow-sm"
              inactiveClassName="border border-transparent bg-transparent text-[#D8CBB8] hover:text-[#FAF6F0]"
              activeTextClassName="text-[#FAF6F0]"
              className="min-h-[36px] px-3 py-1 text-xs font-semibold"
            >
              <CountryFlag
                code="IN"
                className="h-3 w-4 shrink-0 rounded-[2px]"
              />
              <span>India (₹)</span>
            </SacredTabPill>
            <SacredTabPill
              layoutId="booking-step4-currency-pill"
              isActive={!isIndiaRegion}
              onClick={() => handleRegionCurrencyChange("USD")}
              activeBgClassName="border border-[#F0D278]/70 bg-[#9E3B24] shadow-sm"
              inactiveClassName="border border-transparent bg-transparent text-[#D8CBB8] hover:text-[#FAF6F0]"
              activeTextClassName="text-[#FAF6F0]"
              className="min-h-[36px] px-3 py-1 text-xs font-semibold"
            >
              <span>NRI ($)</span>
            </SacredTabPill>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label="Payment method options"
          className="mt-4 space-y-3"
        >
          {isGbpDisplay && gbpReferenceFee ? (
            <div
              role="note"
              className="rounded-xl border border-[#C59B27]/55 bg-[#FBF3DC] px-4 py-2.5 text-xs leading-relaxed text-[#5C4E44]"
            >
              <strong className="font-semibold text-[#1E1B18]">
                UK Display Currency ({gbpReferenceFee} GBP):
              </strong>{" "}
              Razorpay international checkout settles securely in USD (
              <strong className="font-semibold text-[#1E1B18]">
                {formattedFee}
              </strong>
              ), or switch to{" "}
              <strong className="font-semibold text-[#1E1B18]">India (₹)</strong>{" "}
              for Indian cards &amp; UPI.
            </div>
          ) : null}
          {(currency === "INR" ? INR_METHODS : USD_METHODS).map((option) => {
            const isSelected = activePaymentMethod === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  if (currency === "INR") {
                    setInrMethod(option.id as "upi" | "card");
                  } else {
                    setUsdMethod(option.id as "card" | "apple_pay");
                  }
                }}
                className={`flex min-h-[60px] w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${
                  isSelected
                    ? "border-kumkum bg-ivory ring-1 ring-kumkum/20"
                    : "border-border-subtle bg-ivory/75 hover:border-marigold"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {option.title}
                  </p>
                  <p className="mt-0.5 text-xs text-umber">{option.subtitle}</p>
                </div>

                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-marigold bg-marigold text-ivory"
                      : "border-border-strong bg-parchment"
                  }`}
                >
                  {isSelected ? (
                    <span className="h-2 w-2 rounded-full bg-ivory" />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>

        {paymentsMode === "demo" ? (
          <div
            role="status"
            className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#C59B27]/75 bg-[#FBF3DC] px-4 py-2.5 text-xs font-medium text-[#7A5012]"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#C59B27]"
            />
            <span>
              Test Verification Mode — No real charge until Razorpay goes live
            </span>
          </div>
        ) : null}

        {/* 10-Minute Slot Hold Reassurance */}
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#C59B27]/40 bg-[#FBF3DC]/70 px-4 py-3">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5 shrink-0 text-[#9E3B24]"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M12 7.5V12L15 14"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <p className="text-xs leading-relaxed text-[#3E352D] sm:text-sm">
            <strong className="font-semibold text-[#1E1B18]">
              10-Minute Slot Hold:
            </strong>{" "}
            Your selected IST slot is safely reserved while you complete payment.
          </p>
        </div>
      </section>

      {/* Cancellation & Rescheduling Policy */}
      <div className="rounded-2xl border border-border-subtle bg-ivory p-4">
        <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-sm text-ink">
          <input
            id="booking-policy-checkbox"
            type="checkbox"
            checked={agreedToPolicy}
            aria-invalid={policyError}
            onChange={(e) => {
              setAgreedToPolicy(e.target.checked);
              if (e.target.checked) setPolicyError(false);
            }}
            className="mt-0.5 h-5 w-5 shrink-0 rounded border-border-strong accent-kumkum"
          />
          <span className="leading-relaxed">
            I agree to the{" "}
            <Link
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/cancellation-policy"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="font-semibold text-kumkum underline decoration-marigold/60 underline-offset-4 hover:text-kumkum-hover"
            >
              Cancellation &amp; Rescheduling Policy
            </Link>
            : slots can be rescheduled with at least 12 hours&apos; prior notice
            via the desk.
          </span>
        </label>
        {policyError ? (
          <p className="mt-2 text-xs font-medium text-kumkum">
            Please acknowledge the 12-hour rescheduling policy to confirm your
            booking.
          </p>
        ) : null}
      </div>

      {/* Bottom Checkout & Back Controls */}
      <div className="flex flex-col-reverse gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full border border-border-strong bg-ivory px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-marigold sm:w-auto"
        >
          <span aria-hidden="true">←</span>
          <span>Back to Details</span>
        </button>

        <button
          type="button"
          onClick={() => void handleConfirmAndPay()}
          disabled={isSubmitting}
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-7 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover disabled:cursor-wait disabled:opacity-80 sm:flex-1 sm:max-w-md"
        >
          <span>
            {isSubmitting
              ? "Securing slot & opening checkout..."
              : `Pay ${formattedFee} & Confirm Slot →`}
          </span>
        </button>
      </div>
    </div>
  );
}
