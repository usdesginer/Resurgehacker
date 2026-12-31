import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Shield } from "lucide-react";
import {
  getCategoriesWithCounts,
  getExperts,
  getMarketplaceData,
  getMarketplaceStats,
} from "@/lib/data/store";
import {
  getAuthenticatedUser,
  getCurrentAdminSession,
} from "@/lib/supabase/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { AdminAccessDenied } from "@/components/AdminAccessDenied";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Manage ResurgeHacker experts, verification approvals, quote requests, reviews, categories, and FAQs.",
};

async function AdminLoader() {
  await io();
  const adminSession = await getCurrentAdminSession();
  if (!adminSession) {
    const auth = await getAuthenticatedUser();
    if (!auth) {
      redirect("/admin/login");
    }
    return <AdminAccessDenied email={auth.user.email || "Unknown user"} />;
  }

  const [experts, categories, db, stats] = await Promise.all([
    getExperts({ includeUnverified: true, sort: "newest" }),
    getCategoriesWithCounts(),
    getMarketplaceData({ includePrivateAdminData: true }),
    getMarketplaceStats(),
  ]);

  return (
    <AdminDashboardClient
      adminEmail={adminSession.user.email || adminSession.fullName}
      initialExperts={experts}
      initialCategories={categories}
      initialQuotes={db.quoteRequests}
      initialReviews={db.reviews}
      initialContacts={db.contactMessages}
      initialFaqs={db.faqItems}
      initialStats={stats}
      initialSettings={db.platformSettings}
    />
  );
}

export default function AdminPage() {
  return (
    <>
      <section className="bg-[#0B1918] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#17302C] px-3 py-1 text-xs font-semibold text-[#D6E3DF]">
            <Shield className="h-3.5 w-3.5 text-[#55E6B0]" />
            Supabase-Protected Administration
          </div>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            ResurgeHacker Admin Dashboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#B8C7C3] sm:text-base">
            Register cybersecurity experts, approve verification status, review
            real-time quote requests, and manage platform branding.
          </p>
        </div>
      </section>

      <section className="bg-[#F5F4EE] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#DCE3DF] bg-white p-12 text-center text-sm text-[#52635F]">
                Verifying administrator session and loading live data...
              </div>
            }
          >
            <AdminLoader />
          </Suspense>
        </div>
      </section>
    </>
  );
}
