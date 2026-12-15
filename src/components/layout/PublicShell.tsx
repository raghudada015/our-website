"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { BreadcrumbStructuredData } from "@/components/seo/StructuredData";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { TopDevotionalBar } from "./TopDevotionalBar";

export function PublicShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") ?? false;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1") &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          registrations.forEach((reg) => {
            void reg.unregister();
          });
        })
        .catch(() => {});
    }
  }, []);

  const skipLink = (
    <a
      href="#main-content"
      className="skip-to-content inline-flex min-h-[44px] items-center justify-center rounded-full border border-kumkum bg-ivory px-5 py-2 text-sm font-semibold text-kumkum shadow-[var(--shadow-card)]"
    >
      Skip to main content
    </a>
  );

  if (isAdminRoute) {
    return (
      <>
        {skipLink}
        {children}
      </>
    );
  }

  const isServiceDetail =
    Boolean(pathname?.startsWith("/services/")) && pathname !== "/services";

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      {pathname && pathname !== "/" ? (
        <BreadcrumbStructuredData pathname={pathname} />
      ) : null}
      {skipLink}
      <TopDevotionalBar />
      <Navbar />
      <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col overflow-x-clip outline-none">
        {children}
      </div>
      <div
        className={
          isServiceDetail
            ? "bg-[#1E1B18] pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0"
            : "bg-[#1E1B18]"
        }
      >
        <Footer />
      </div>
    </div>
  );
}
