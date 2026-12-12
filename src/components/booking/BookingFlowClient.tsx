"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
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
  const bookCopy = SACRED_COPY[locale].bookPage;

  const queryServiceParam = searchParams.get("service")?.trim() ?? "";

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

  const selectedService = useMemo(
    () =>
      services.find(
        (item) =>
          item.id === selectedServiceId &&
          item.isActive &&
          isFixedSlotService(item)
      ) ?? null,
    [services, selectedServiceId]
  );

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

  const handleSelectSlot = (slot: ComputedSlot) => {
    setSelectedDateISO(slot.anchorDate);
    setSelectedSlot(slot);
  };

  const handleConfirmed = (booking: Booking, payment: Payment) => {
    setConfirmedBooking(booking);
    setConfirmedPayment(payment);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const canContinueStep1 = Boolean(selectedService && selectedMode);
  const canContinueStep2 = Boolean(selectedService && selectedSlot);

  const goToStep = (nextStep: BookingStepNumber) => {
    setStep(nextStep);
    setMaxReachedStep((prev) => (nextStep > prev ? nextStep : prev));
  };

  if (confirmedBooking) {
    return (
      <div className="bg-ivory py-12 sm:py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BookingConfirmationView
            booking={confirmedBooking}
            payment={confirmedPayment}
            service={selectedService}
          />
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
              selectedMode={selectedMode}
              selectedDateLabel={selectedDateISO}
              selectedSlot={selectedSlot}
            />
          </div>

          {/* Left Main Step Content */}
          <div className="lg:col-span-8">
            {step === 1 ? (
              <div>
                <StepServiceSelect
                  selectedServiceId={selectedServiceId}
                  selectedMode={selectedMode}
                  onSelectService={handleSelectService}
                  onSelectMode={setSelectedMode}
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
                  selectedMode={selectedMode}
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
              selectedMode &&
              selectedSlot ? (
              <StepReviewPay
                service={selectedService}
                deliveryMode={selectedMode}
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
              selectedMode={selectedMode}
              selectedDateLabel={selectedDateISO}
              selectedSlot={selectedSlot}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
