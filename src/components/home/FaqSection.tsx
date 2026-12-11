"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  Reveal,
  useSafeReducedMotion,
} from "@/components/ui/MotionPrimitives";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";

const FAQ_ITEMS = [
  {
    id: "faq-nri-timezone",
    question: "How do fixed-slot bookings work for international / NRI devotees?",
    answer:
      "All Astrology and Vastu slots are anchored to Pujya Shree Raghu Dada's daily schedule in India (IST) and automatically converted into your local timezone in the booking calendar. You can pay securely in USD ($) or INR (₹) and join privately via Zoom or WhatsApp Video from the USA, UK, Canada, UAE, Australia, or anywhere worldwide.",
  },
  {
    id: "faq-pooja-pricing",
    question:
      "Why do Poojas, Live E-Poojas, and Bhagwat Katha not have fixed online prices?",
    answer:
      "In Vedic tradition, Pooja Vidhi and Shrimad Bhagwat Katha depend on the specific Sankalp, auspicious Panchang Muhurat, duration, Samagri arrangements, and whether the ritual is performed on-site or live via video. Families connect directly with Pujya Shree Raghu Dada's desk first so Muhurat, ritual details, and Dakshina are finalized clearly and transparently.",
  },
  {
    id: "faq-consultation-details",
    question:
      "What details do I need before booking an Astrology or Vastu consultation?",
    answer:
      "For Janma Kundli, Career Muhurat, or Kundli Milan, please keep your Date of Birth, exact Time of Birth, and Place of Birth ready, along with up to three focused life questions. For Vastu Shastra consultations, keep your property type and a simple floor plan (with North direction noted) ready for review.",
  },
  {
    id: "faq-live-epooja",
    question: "How does a Live NRI E-Pooja work if my family lives abroad?",
    answer:
      "Once your Muhurat is finalized with our Seva Desk, all required Pooja Samagri and Kalash arrangements are prepared at the altar in India. At the scheduled time, Pujya Shree Raghu Dada recites your family's Gotra, Nakshatra, and Sankalp names while your household participates live over HD video.",
  },
  {
    id: "faq-languages",
    question: "Which languages are consultations conducted in?",
    answer:
      "Consultations and ritual explanations are conducted fluently in English, Gujarati, and Hindi — based on whichever language brings your family the greatest comfort and clarity.",
  },
  {
    id: "faq-reschedule",
    question: "Can I reschedule my confirmed Astrology or Vastu slot?",
    answer:
      "Yes. Confirmed fixed-slot Astrology or Vastu consultations can be rescheduled with at least 12 hours advance notice by coordinating directly with our desk on WhatsApp or phone so your slot can be smoothly moved to another available time.",
  },
] as const;

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);
  const prefersReduced = useSafeReducedMotion();

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section aria-labelledby="faq-heading">
      <EditorialBackground
        variant="editorial-ivory"
        showSwissGrid
        ticks={["FAQ", "01–06"]}
        className="border-b border-[#C59B27]/20 py-14 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column */}
          <Reveal className="lg:col-span-4">
            <p
              style={{ fontFamily: "var(--font-ceremonial)" }}
              className="text-xs font-bold uppercase tracking-[0.2em] text-marigold"
            >
              Common Questions
            </p>
            <h2
              id="faq-heading"
              className="text-sacred-gradient mt-2 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
            >
              Clarity Before You Book
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-umber sm:text-base">
              Quick answers on India vs. NRI bookings, timezone sync, and
              Pooja / Katha coordination.
            </p>

            <div className="mt-6 rounded-2xl border border-border-subtle bg-ivory p-4 shadow-[var(--shadow-subtle)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-kumkum">
                Have another question?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-umber">
                Message Pujya Shree Raghu Dada&apos;s Seva Desk directly on
                WhatsApp.
              </p>
              <a
                href={ACHARYA_PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-border-strong bg-parchment/70 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-marigold hover:text-kumkum"
              >
                <SocialBrandIcon platform="whatsapp" className="h-4 w-4 shrink-0" />
                <span>WhatsApp Desk</span>
                <span className="text-umber">
                  {ACHARYA_PROFILE.kathaContactDisplay}
                </span>
              </a>
            </div>
          </Reveal>

          {/* Right Column: Hairline Accordion */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-border-subtle border-y border-border-subtle">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                const triggerId = `${item.id}-trigger`;
                const panelId = `${item.id}-panel`;

                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        id={triggerId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                        className="group flex min-h-[52px] w-full items-center justify-between gap-4 py-4 text-left transition-colors focus-visible:rounded-md"
                      >
                        <span className="font-serif text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-kumkum sm:text-xl">
                          {item.question}
                        </span>

                        <span
                          aria-hidden="true"
                          className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-ivory text-kumkum transition-colors group-hover:border-marigold"
                        >
                          {/* Horizontal bar */}
                          <span className="h-[1.5px] w-3 bg-current" />
                          {/* Vertical bar rotates to 0 when open */}
                          <span
                            className={`absolute h-3 w-[1.5px] bg-current transition-transform duration-200 ${
                              isOpen ? "rotate-90 scale-y-0" : "rotate-0 scale-y-100"
                            }`}
                          />
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          initial={
                            prefersReduced
                              ? false
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: "auto", opacity: 1 }}
                          exit={
                            prefersReduced
                              ? undefined
                              : { height: 0, opacity: 0 }
                          }
                          transition={{ duration: 0.25, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pr-8 text-sm leading-relaxed text-umber sm:text-[15px]">
                            {item.answer}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
