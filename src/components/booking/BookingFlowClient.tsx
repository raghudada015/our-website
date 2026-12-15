"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { usePreferences } from "@/components/layout/PreferencesProvider";
import { isFixedSlotService } from "@/lib/currency";
import { SACRED_COPY } from "@/lib/i18n";
import type {
  Booking,
  ComputedSlot,
  DeliveryMode,
  ISODateString,
  Payment,
  Service,
} from "@/lib/types";
import { BookingConfirmationView } from "./BookingConfirmationView";
import { BookingStepper, type BookingStepNumber } from "./BookingStepper";
import { BookingSummaryCard } from "./BookingSummaryCard";
import { StepDateTimeSelect } from "./StepDateTimeSelect";
import {
  INITIAL_BOOKING_INTAKE_STATE,
  StepIntakeForm,
  type BookingIntakeFormState,
} from "./StepIntakeForm";
import { StepReviewPay } from "./StepReviewPay";
import { StepServiceSelect } from "./StepServiceSelect";

const CONFIRMED_RECEIPT_STORAGE_KEY = "raghudada_confirmed_booking_receipt_v1";

interface PersistedConfirmedReceipt {
  booking: Booking;
  payment: Payment | null;
  serviceId: string;
}

const receiptListeners = new Set<() => void>();
let cachedReceiptRaw: string | null = null;
let cachedReceiptParsed: PersistedConfirmedReceipt | null = null;

function subscribeConfirmedReceipt(listener: () => void) {
  receiptListeners.add(listener);
  return () => {
    receiptListeners.delete(listener);
  };
}

function getConfirmedReceiptServerSnapshot(): PersistedConfirmedReceipt | null {
  return null;
}

function getConfirmedReceiptClientSnapshot(): PersistedConfirmedReceipt | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(CONFIRMED_RECEIPT_STORAGE_KEY);
    if (raw === cachedReceiptRaw) {
      return cachedReceiptParsed;
    }
    cachedReceiptRaw = raw;
    if (!raw) {
      cachedReceiptParsed = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedConfirmedReceipt> | null;
    if (
      parsed &&
      parsed.booking &&
      typeof parsed.booking.bookingReference === "string"
    ) {
      cachedReceiptParsed = {
        booking: parsed.booking,
        payment: parsed.payment ?? null,
        serviceId: parsed.serviceId ?? parsed.booking.serviceId,
      };
    } else {
      cachedReceiptParsed = null;
    }
    return cachedReceiptParsed;
  } catch {
    cachedReceiptRaw = null;
    cachedReceiptParsed = null;
    return null;
  }
}

function persistConfirmedReceipt(receipt: PersistedConfirmedReceipt): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      CONFIRMED_RECEIPT_STORAGE_KEY,
      JSON.stringify(receipt)
    );
  } catch {
    // Ignore storage quota or private-mode access restrictions cleanly
  }
  receiptListeners.forEach((listener) => listener());
}

function resolveDefaultMode(service: Service | null): DeliveryMode | null {
  if (!service || service.deliveryModes.length === 0) return null;
  if (service.deliveryModes.includes("online_video")) {
    return "online_video";
  }
  return service.deliveryModes[0];
}

export function BookingFlowClient() {
  const searchParams = useSearchParams();
  const { services, locale } = useAppStore();
  const { isHydrated: isPrefHydrated } = usePreferences();
  const bookCopy = SACRED_COPY[locale].bookPage;

  const queryServiceParam = searchParams.get("service")?.trim() ?? "";
  const confirmedQueryRef = searchParams.get("confirmed")?.trim() ?? "";

  const restoredReceipt = useSyncExternalStore(
    subscribeConfirmedReceipt,
    getConfirmedReceiptClientSnapshot,
    getConfirmedReceiptServerSnapshot
  );

  const matchedQueryService = useMemo(() => {
    if (!queryServiceParam) return null;
    return (
      services.find(
        (item) =>
          item.isActive &&
          (item.id === queryServiceParam || item.slug === queryServiceParam)
      ) ?? null
    );
  }, [queryServiceParam, services]);

  const initialFixedService =
    matchedQueryService && isFixedSlotService(matchedQueryService)
      ? matchedQueryService
      : null;

  const nonFixedNoticeServiceTitle =
    matchedQueryService && !isFixedSlotService(matchedQueryService)
      ? matchedQueryService.title
      : null;

  const [step, setStep] = useState<BookingStepNumber>(1);
  const [maxReachedStep, setMaxReachedStep] = useState<BookingStepNumber>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialFixedService?.id ?? ""
  );
  const [selectedMode, setSelectedMode] = useState<DeliveryMode | null>(
    resolveDefaultMode(initialFixedService)
  );
  const [selectedDateISO, setSelectedDateISO] = useState<ISODateString | null>(
    null
  );
  const [selectedSlot, setSelectedSlot] = useState<ComputedSlot | null>(null);
  const [intakeData, setIntakeData] = useState<BookingIntakeFormState>(
    INITIAL_BOOKING_INTAKE_STATE
  );
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(
    null
  );
  const [confirmedPayment, setConfirmedPayment] = useState<Payment | null>(
    null
  );

  const effectiveSelectedServiceId =
    selectedServiceId || initialFixedService?.id || "";

  const effectiveSelectedMode =
    selectedMode ??
    (effectiveSelectedServiceId &&
    effectiveSelectedServiceId === initialFixedService?.id
      ? resolveDefaultMode(initialFixedService)
      : null);

  const selectedService = useMemo(
    () =>
      services.find(
        (item) =>
          item.id === effectiveSelectedServiceId &&
          item.isActive &&
          isFixedSlotService(item)
      ) ?? null,
    [services, effectiveSelectedServiceId]
  );

  const activeConfirmedBooking = useMemo(() => {
    if (confirmedBooking) return confirmedBooking;
    if (
      confirmedQueryRef &&
      restoredReceipt?.booking.bookingReference === confirmedQueryRef
    ) {
      return restoredReceipt.booking;
    }
    return null;
  }, [confirmedBooking, confirmedQueryRef, restoredReceipt]);

  const activeConfirmedPayment = useMemo(() => {
    if (confirmedBooking) return confirmedPayment;
    if (
      confirmedQueryRef &&
      restoredReceipt?.booking.bookingReference === confirmedQueryRef
    ) {
      return restoredReceipt.payment;
    }
    return null;
  }, [confirmedBooking, confirmedPayment, confirmedQueryRef, restoredReceipt]);

  const confirmationService = useMemo(() => {
    if (!activeConfirmedBooking) return selectedService;
    return (
      services.find((item) => item.id === activeConfirmedBooking.serviceId) ??
      selectedService
    );
  }, [activeConfirmedBooking, services, selectedService]);

  const handleSelectService = (service: Service) => {
    if (service.id !== selectedServiceId) {
      setSelectedSlot(null);
    }
    setSelectedServiceId(service.id);
    setSelectedMode((prevMode) => {
      if (prevMode && service.deliveryModes.includes(prevMode)) {
        return prevMode;
      }
      return resolveDefaultMode(service);
    });
  };

  const handleSelectDate = (dateISO: ISODateString) => {
    if (dateISO !== selectedDateISO && selectedSlot?.anchorDate !== dateISO) {
      setSelectedSlot(null);
    }
    setSelectedDateISO(dateISO);
  };

  const handleSelectMode = (nextMode: DeliveryMode) => {
    if (nextMode !== effectiveSelectedMode) {
      setSelectedSlot(null);
    }
    setSelectedMode(nextMode);
  };

  const handleSelectSlot = (slot: ComputedSlot) => {
    setSelectedDateISO(slot.anchorDate);
    setSelectedSlot(slot);
  };

  const handleConfirmed = (booking: Booking, payment: Payment) => {
    setConfirmedBooking(booking);
    setConfirmedPayment(payment);

    if (typeof window !== "undefined") {
      persistConfirmedReceipt({
        booking,
        payment,
        serviceId: booking.serviceId,
      });

      const url = new URL(window.location.href);
      url.searchParams.set("confirmed", booking.bookingReference);
      window.history.replaceState(window.history.state, "", url.toString());
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStartFreshBooking = () => {
    setConfirmedBooking(null);
    setConfirmedPayment(null);
    setSelectedSlot(null);
    setStep(1);
    setMaxReachedStep(1);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("confirmed");
      window.history.replaceState(window.history.state, "", url.toString());
    }
  };

  const canContinueStep1 = Boolean(selectedService && effectiveSelectedMode);
  const canContinueStep2 = Boolean(selectedService && selectedSlot);

  const goToStep = (nextStep: BookingStepNumber) => {
    setStep(nextStep);
    setMaxReachedStep((prev) => (nextStep > prev ? nextStep : prev));
  };

  if (activeConfirmedBooking) {
    return (
      <div className="bg-ivory py-12 sm:py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BookingConfirmationView
            booking={activeConfirmedBooking}
            payment={activeConfirmedPayment}
            service={confirmationService}
          />
        </div>
      </div>
    );
  }

  if (confirmedQueryRef) {
    return (
      <div className="bg-ivory py-12 sm:py-16 md:py-20">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="temple-card-ivory gold-shimmer-border rounded-2xl p-6 text-center sm:p-8">
            <p className="font-ceremonial-eyebrow text-[11px] font-bold text-[#9E3B24]">
              Sacred Receipt Recovery
            </p>
            {!isPrefHydrated ? (
              <p className="mt-3 text-sm text-umber">
                Loading consultation voucher {confirmedQueryRef}…
              </p>
            ) : (
              <>
                <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
                  Retrieve Receipt {confirmedQueryRef}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-umber">
                  For your privacy, instant receipts are kept inside your active
                  browser session. Verify your reference on Track Booking to view
                  your live voucher, Google Meet room, or reschedule options.
                </p>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    href={`/track?ref=${encodeURIComponent(confirmedQueryRef)}`}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-kumkum bg-kumkum px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover"
                  >
                    Open Voucher on Track Booking →
                  </Link>
                  <button
                    type="button"
                    onClick={handleStartFreshBooking}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-border-strong bg-ivory px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-marigold"
                  >
                    Book Another Slot
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory py-6 sm:py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="max-w-3xl">
          <p
            style={{ fontFamily: "var(--font-ceremonial)" }}
            className="text-xs font-bold uppercase tracking-[0.18em] leading-relaxed text-marigold"
          >
            {bookCopy.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-snug tracking-tight text-ink sm:text-4xl">
            {bookCopy.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-umber sm:text-base">
            {bookCopy.subtitle}
          </p>
        </div>

        {/* Sticky 4-Step Progress Stepper */}
        <div className="mt-6">
          <BookingStepper
            currentStep={step}
            maxReachedStep={maxReachedStep}
            onStepSelect={(targetStep) => {
              if (targetStep <= maxReachedStep) {
                setStep(targetStep);
              }
            }}
          />
        </div>

        {/* Main 2-Column Booking Shell */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Mobile Compact Summary Bar */}
          <div className="lg:hidden">
            <BookingSummaryCard
              selectedService={selectedService}
              selectedMode={effectiveSelectedMode}
              selectedDateLabel={selectedDateISO}
              selectedSlot={selectedSlot}
            />
          </div>

          {/* Left Main Step Content */}
          <div className="lg:col-span-8">
            {step === 1 ? (
              <div>
                <StepServiceSelect
                  selectedServiceId={effectiveSelectedServiceId}
                  selectedMode={effectiveSelectedMode}
                  onSelectService={handleSelectService}
                  onSelectMode={handleSelectMode}
                  nonFixedNoticeServiceTitle={nonFixedNoticeServiceTitle}
                />

                <div className="mt-8 flex justify-end border-t border-border-subtle pt-6">
                  <button
                    type="button"
                    disabled={!canContinueStep1}
                    onClick={() => goToStep(2)}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-7 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover disabled:cursor-not-allowed disabled:border-border-subtle disabled:bg-parchment disabled:text-umber/60 sm:w-auto"
                  >
                    <span>Continue to Date &amp; Time</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            ) : step === 2 && selectedService ? (
              <div>
                <StepDateTimeSelect
                  service={selectedService}
                  selectedMode={effectiveSelectedMode}
                  selectedDateISO={selectedDateISO}
                  selectedSlot={selectedSlot}
                  onSelectDate={handleSelectDate}
                  onSelectSlot={handleSelectSlot}
                />

                <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-border-strong bg-ivory px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-marigold sm:w-auto"
                  >
                    <span aria-hidden="true">←</span>
                    <span>Back to Service</span>
                  </button>

                  <button
                    type="button"
                    disabled={!canContinueStep2}
                    onClick={() => goToStep(3)}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-kumkum bg-kumkum px-7 py-3 text-sm font-semibold text-ivory transition-colors hover:border-marigold hover:bg-kumkum-hover disabled:cursor-not-allowed disabled:border-border-subtle disabled:bg-parchment disabled:text-umber/60 sm:w-auto"
                  >
                    <span>Continue to Your Details</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            ) : step === 3 && selectedService ? (
              <StepIntakeForm
                service={selectedService}
                intakeData={intakeData}
                onChange={setIntakeData}
                onBack={() => setStep(2)}
                onContinue={() => goToStep(4)}
              />
            ) : step === 4 &&
              selectedService &&
              effectiveSelectedMode &&
              selectedSlot ? (
              <StepReviewPay
                service={selectedService}
                deliveryMode={effectiveSelectedMode}
                slot={selectedSlot}
                intakeData={intakeData}
                onEditStep={(target) => setStep(target)}
                onBack={() => setStep(3)}
                onConfirmed={handleConfirmed}
              />
            ) : null}
          </div>

          {/* Desktop Sticky Summary Rail */}
          <div className="hidden lg:col-span-4 lg:block">
            <BookingSummaryCard
              selectedService={selectedService}
              selectedMode={effectiveSelectedMode}
              selectedDateLabel={selectedDateISO}
              selectedSlot={selectedSlot}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
