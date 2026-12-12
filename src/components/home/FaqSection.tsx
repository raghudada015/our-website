"use client";

import Link from "next/link";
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
      "All consultation slots anchor to Surat (IST) and convert automatically into your local timezone inside the booking calendar. Join privately via Zoom or WhatsApp Video from the USA, UK, Canada, UAE, or Australia.",
  },
  {
    id: "faq-pooja-pricing",
    question:
      "Why do Poojas, Live E-Poojas, and Bhagwat Katha require desk coordination?",
    answer:
      "Each family's ceremony depends on auspicious Panchang Muhurat, Gotra Sankalp, duration, and Samagri needs. Connecting directly with our Seva Desk ensures every arrangement and Dakshina detail is agreed clearly upfront.",
  },
  {
    id: "faq-consultation-details",
    question:
      "What details should I prepare before an Astrology, Vastu, or Palmistry reading?",
    answer:
      "For Kundli or Milan, keep Date, Time, and Place of Birth ready; for Vastu, keep a floor plan with North marked. For Hastrekha (Palmistry), no exact birth time is needed—clear palm photos are sufficient.",
  },
  {
    id: "faq-live-epooja",
    question: "How does a Live NRI E-Pooja work if my family lives abroad?",
    answer:
      "Our Seva Desk prepares all Samagri and Kalash offerings at the sacred altar in India on your finalized Muhurat. During the live HD video session, your family participates in Sankalp, Mantra, and Aarti in real time.",
  },
  {
    id: "faq-languages",
    question: "Which languages are consultations and Kathas conducted in?",
    answer:
      "All consultations, Live E-Poojas, and Katha narrations are conducted fluently in English, Gujarati, and Hindi. You may select your preferred language directly in the booking form.",
  },
  {
    id: "faq-reschedule",
    question: "Can I reschedule a confirmed appointment slot?",
    answer:
      "Yes, confirmed consultation slots can be rescheduled with at least 12 hours advance notice. Simply message our desk on WhatsApp or use the Track / Lookup page with your booking reference.",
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

            <div className="mt-6 rounded-2xl border border-[#C59B27]/30 bg-ivory p-6 shadow-[var(--shadow-subtle)]">
              <p
                style={{ fontFamily: "var(--font-ceremonial)" }}
                className="text-[11px] font-bold uppercase tracking-[0.2em] text-kumkum"
              >
                Have another question?
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-umber">
                Message Pujya Shree Raghu Dada&apos;s Seva Desk directly on
                WhatsApp.
              </p>
              <a
                href={ACHARYA_PROFILE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-border-strong bg-parchment/70 px-4 py-2 text-xs font-semibold tabular-nums text-ink transition-colors hover:border-marigold hover:text-kumkum"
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

            <div className="mt-6 flex justify-start">
              <Link
                href="/faq"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C59B27]/55 bg-[#FAF6F0] px-5 py-2 text-xs font-semibold text-kumkum shadow-[var(--shadow-subtle)] transition-colors hover:border-kumkum hover:bg-parchment sm:text-sm"
              >
                <span>View All Devotee FAQs</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
        </div>
      </EditorialBackground>
    </section>
  );
}
