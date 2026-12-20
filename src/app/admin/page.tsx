import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPortalClient } from "@/components/admin/AdminPortalClient";

export const metadata: Metadata = {
  title: {
    absolute: "Desk Operations Portal | Pujya Shree Raghu Dada",
  },
  description:
    "Authorized Seva Desk portal for managing consultations, Pooja & Katha inquiries, IST availability rules, and blocked Katha dates.",
  manifest: "/admin-manifest.webmanifest",
  robots: {
    index: false,
    follow: false,
  },
};

function AdminLoadingFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center overflow-x-clip bg-ivory px-4 py-12">
      <div className="rounded-2xl border border-border-subtle bg-parchment/70 px-8 py-6 text-center">
        <p className="font-serif text-lg font-semibold text-ink">
          Loading Desk Operations Portal…
        </p>
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoadingFallback />}>
      <AdminPortalClient />
    </Suspense>
  );
}
