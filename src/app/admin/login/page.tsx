import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentAdminSession, hasAnyAdminAccount } from "@/lib/supabase/auth";
import { AdminLoginClient } from "@/components/AdminLoginClient";

export const metadata: Metadata = {
  title: "Admin Sign In",
  description: "Supabase-authenticated login for ResurgeHacker administrators.",
};

async function AdminLoginLoader() {
  await io();
  const session = await getCurrentAdminSession();
  if (session) {
    redirect("/admin");
  }

  const hasAdmin = await hasAnyAdminAccount();
  return <AdminLoginClient hasAdmin={hasAdmin} />;
}

export default function AdminLoginPage() {
  return (
    <section className="bg-[#F5F4EE] py-16 sm:py-24">
      <div className="px-4">
        <Suspense
          fallback={
            <div className="mx-auto max-w-md rounded-2xl border border-[#DCE3DF] bg-white p-8 text-center text-sm text-[#52635F]">
              Checking administrator session...
            </div>
          }
        >
          <AdminLoginLoader />
        </Suspense>
      </div>
    </section>
  );
}
