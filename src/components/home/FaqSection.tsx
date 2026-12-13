"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAppStore } from "@/components/layout/AppStoreProvider";
import { EditorialBackground } from "@/components/ui/EditorialBackground";
import {
  Reveal,
  useSafeReducedMotion,
} from "@/components/ui/MotionPrimitives";
import { SocialBrandIcon } from "@/components/ui/SocialBrandIcons";
import { ACHARYA_PROFILE } from "@/lib/mockData";
import { getConsultationFeeRangeLabel } from "@/lib/serviceHelpers";

const STATIC_FAQ_ITEMS = [
  {
    id: "faq-custom-muhurat",
    question: "Why Yagnas, Pujas & Katha have custom Muhurat & Dakshina",
    answer:
      "Every family ritual depends on Panchang Muhurat, Gotra Sankalp, and Samagri scope. Our Seva Desk confirms auspicious dates and Dakshina personally before finalizing.",
  },
  {
    id: "faq-prep-details",
    question: "What details to keep ready before booking",
    answer:
      "Keep birth date, time, and city ready for Kundli or Milan; keep floor plans for Vastu. For Hastrekha Palmistry, clear palm photos suffice.",
  },
  {
    id: "faq-visa-epooja",
    question: "How Videsh Visa Puja & Live E-Pooja work",
    answer:
      "Dada prepares all Samagri and Kalash offerings at our Indian altar on your Muhurat. Families join live on HD video for Sankalp, Mantra, and Aarti.",
  },
  {
    id: "faq-reschedule",
    question: "How rescheduling works",
    answer:
      "You can reschedule any consultation slot up to 12 hours before session start. Use your RD reference on Track Booking or message our WhatsApp Desk.",
  },
] as const;

export function FaqSection() {
  const { services } = useAppStore();
  const [openId, setOpenId] = useState<string | null>("faq-nri-timezone");
  const prefersReduced = useSafeReducedMotion();

  const indiaRange = getConsultationFeeRangeLabel(services, "INR");
  const usdRange = getConsultationFeeRangeLabel(services, "USD");

  const faqItems = [
    {
      id: "faq-nri-timezone",
      question: "How NRI timezones & fees work",
      answer:
        indiaRange && usdRange
          ? `India sessions are ${indiaRange}; NRI sessions are ${usdRange}. Slots anchor to IST and auto-convert to your local time.`
          : "Fixed-slot consultations display transparent India (INR) and Overseas/NRI (USD/GBP) fees. Slots anchor to IST and auto-convert to your local time.",
    },
    ...STATIC_FAQ_ITEMS,
  ];

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section aria-labelledby="faq-heading">
      <EditorialBackground
        variant="deep-legacy"
        className="border-y border-[#C59B27]/35 py-14 md:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left Column */}
            <Reveal className="lg:col-span-4">
              <p className="font-ceremonial-eyebrow text-xs font-bold text-[#F0D278]">
                Common Questions
              </p>
              <h2
                id="faq-heading"
                className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#FAF6F0] md:text-4xl"
              >
                Clarity Before You Book
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D8CBB8] sm:text-base">
                Direct answers on slots, custom rituals, and rescheduling.
              </p>

              <div className="temple-card-dark gold-shimmer-border mt-6 rounded-2xl p-6">
                <p className="font-ceremonial-eyebrow text-[11px] font-bold text-[#F0D278]">
                  Need Direct Guidance?
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#D8CBB8]">
                  Message Pujya Shree Raghu Dada&apos;s Seva Desk on WhatsApp.
                </p>
                <a
                  href={ACHARYA_PROFILE.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#C59B27]/50 bg-[#120A07]/85 px-4 py-2 text-xs font-semibold tabular-sacred text-[#FAF6F0] transition-colors hover:border-[#F0D278] hover:text-[#F0D278]"
                >
                  <SocialBrandIcon
                    platform="whatsapp"
                    className="h-4 w-4 shrink-0"
                  />
                  <span>WhatsApp Desk</span>
                  <span className="text-[#E8C973]">
                    {ACHARYA_PROFILE.kathaContactDisplay}
                  </span>
                </a>
              </div>
            </Reveal>

            {/* Right Column: Bite-Sized 5-Question Hairline Accordion */}
            <div className="lg:col-span-8">
              <div className="divide-y divide-[#C59B27]/25 border-y border-[#C59B27]/25">
                {faqItems.map((item, idx) => {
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
                          className="group flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors focus-visible:rounded-md"
                        >
                          <span className="flex items-baseline gap-3">
                            <span
                              style={{ fontFamily: "var(--font-ceremonial)" }}
                              className="text-xs font-bold tabular-sacred text-[#F0D278]"
                            >
                              0{idx + 1}
                            </span>
                            <span className="font-display text-xl font-semibold leading-snug text-[#FAF6F0] transition-colors group-hover:text-[#F0D278] sm:text-2xl">
                              {item.question}
                            </span>
                          </span>

                          <span
                            aria-hidden="true"
                            className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C59B27]/55 bg-[#120A07]/85 text-[#F0D278] transition-colors group-hover:border-[#F0D278]"
                          >
                            <span className="h-[1.5px] w-3 bg-current" />
                            <span
                              className={`absolute h-3 w-[1.5px] bg-current transition-transform duration-200 ${
                                isOpen
                                  ? "rotate-90 scale-y-0"
                                  : "rotate-0 scale-y-100"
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
                            <p className="pb-5 pl-7 pr-8 text-sm leading-relaxed text-[#E7DDCF]/90 sm:text-[15px]">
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
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C59B27]/55 bg-[#120A07]/85 px-5 py-2 text-xs font-semibold text-[#F0D278] shadow-[var(--shadow-subtle)] transition-colors hover:border-[#F0D278] hover:text-[#FAF6F0] sm:text-sm"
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
