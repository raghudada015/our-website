"use client";

import { useState, type FormEvent } from "react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import type { ServiceInquiry, ServiceInquiryIntent } from "@/lib/types";
import { useDrawerBehavior } from "@/lib/useDrawerBehavior";

interface NewDeskInquiryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const INTENT_OPTIONS: ReadonlyArray<{
  id: ServiceInquiryIntent;
  label: string;
}> = [
  { id: "pooja", label: "Pooja & Vidhi" },
  { id: "e-pooja", label: "Live NRI E-Pooja" },
  { id: "katha", label: "Shrimad Bhagwat Katha" },
  { id: "general", label: "General Inquiry" },
];

function NewDeskInquiryFormBody({ onClose }: { onClose: () => void }) {
  const { ingestServerInquiry } = useAppStore();

  useDrawerBehavior(true, onClose);

  const [intent, setIntent] = useState<ServiceInquiryIntent>("pooja");
  const [serviceTitle, setServiceTitle] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [phoneWhatsApp, setPhoneWhatsApp] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [country, setCountry] = useState<string>("India");
  const [preferredDateOrMonth, setPreferredDateOrMonth] = useState<string>("");
  const [status, setStatus] = useState<"new" | "contacted">("new");
  const [notes, setNotes] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || !phoneWhatsApp.trim()) {
      setErrorMsg("Devotee full name and WhatsApp / phone number are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent,
          serviceTitle: serviceTitle.trim() || undefined,
          fullName: fullName.trim(),
          phoneWhatsApp: phoneWhatsApp.trim(),
          email: email.trim() || undefined,
          city: city.trim() || undefined,
          country: country.trim() || "India",
          preferredDateOrMonth: preferredDateOrMonth.trim() || undefined,
          status,
          notes: notes.trim() || undefined,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        inquiry?: ServiceInquiry;
      };

      if (!response.ok || !payload.ok || !payload.inquiry) {
        setErrorMsg(
          payload.error ?? "Unable to log desk inquiry. Please try again."
        );
        return;
      }

      ingestServerInquiry(payload.inquiry);
      onClose();
    } catch {
      setErrorMsg("Network error while logging inquiry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-desk-inquiry-heading"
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
              DESK INQUIRY • NO FIXED PRICING
            </p>
            <h2
              id="new-desk-inquiry-heading"
              className="mt-0.5 font-display text-xl font-semibold text-ink"
            >
              Log Pooja / Katha Phone Inquiry
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry drawer"
            className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-4 text-xs font-semibold text-ink hover:border-marigold"
          >
            Close
          </button>
        </header>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5"
        >
          {errorMsg ? (
            <div
              role="alert"
              className="border border-kumkum/35 bg-kumkum/10 px-4 py-3 text-xs text-kumkum"
            >
              {errorMsg}
            </div>
          ) : null}

          <div className="space-y-4 border border-border-subtle bg-parchment/60 p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-umber">
                Sacred Intent *
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {INTENT_OPTIONS.map((option) => {
                  const active = intent === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setIntent(option.id)}
                      className={`inline-flex min-h-[44px] items-center justify-center border px-3 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? "border-kumkum bg-kumkum text-ivory"
                          : "border-border-subtle bg-[#FAF6F0] text-ink hover:border-marigold"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="desk-inq-service-title"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
              >
                Ceremony / Katha Title
              </label>
              <input
                id="desk-inq-service-title"
                type="text"
                value={serviceTitle}
                onChange={(e) => setServiceTitle(e.target.value)}
                placeholder="e.g., Griha Pravesh Vidhi or 7-Day Bhagwat Katha"
                className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4 border border-border-subtle bg-parchment/60 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="desk-inq-name"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  Devotee / Host Name *
                </label>
                <input
                  id="desk-inq-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Prashantbhai Desai"
                  className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="desk-inq-phone"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  WhatsApp / Phone *
                </label>
                <input
                  id="desk-inq-phone"
                  type="tel"
                  required
                  value={phoneWhatsApp}
                  onChange={(e) => setPhoneWhatsApp(e.target.value)}
                  placeholder="+91 98251 44556"
                  className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="desk-inq-email"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  Email (Optional)
                </label>
                <input
                  id="desk-inq-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="desk-inq-city"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  City
                </label>
                <input
                  id="desk-inq-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Surat or Edison, NJ"
                  className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="desk-inq-country"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  Country
                </label>
                <input
                  id="desk-inq-country"
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India"
                  className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="desk-inq-dates"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  Preferred Dates / Hindu Month
                </label>
                <input
                  id="desk-inq-dates"
                  type="text"
                  value={preferredDateOrMonth}
                  onChange={(e) => setPreferredDateOrMonth(e.target.value)}
                  placeholder="e.g., Magh Shukla / Feb 2027"
                  className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="desk-inq-status"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  Initial Desk Status
                </label>
                <select
                  id="desk-inq-status"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "new" | "contacted")
                  }
                  className="mt-1.5 min-h-[44px] w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2 text-base text-ink focus:border-kumkum focus:outline-none"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted on Call</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="desk-inq-notes"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-umber"
                >
                  Gotra, Samagri &amp; Venue Details
                </label>
                <textarea
                  id="desk-inq-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Family Gotra, Nakshatra, venue details, Samagri notes, or Muhurat preference (no fixed prices)..."
                  className="mt-1.5 w-full border border-border-subtle bg-[#FAF6F0] px-3.5 py-2.5 text-base leading-relaxed text-ink focus:border-kumkum focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border-subtle pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center border border-border-subtle bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-ink hover:border-marigold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center justify-center border border-kumkum bg-kumkum px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-[#611515] disabled:opacity-55"
            >
              {isSubmitting ? "Saving Inquiry..." : "Save Desk Inquiry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function NewDeskInquiryDrawer({
  isOpen,
  onClose,
}: NewDeskInquiryDrawerProps) {
  if (!isOpen) return null;
  return <NewDeskInquiryFormBody onClose={onClose} />;
}
