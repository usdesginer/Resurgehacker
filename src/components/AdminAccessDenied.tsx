"use client";

import { useRouter } from "next/navigation";
import { LogOut, ShieldAlert } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AdminAccessDenied({ email }: { email: string }) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
      <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
      <h1 className="mt-3 font-heading text-xl font-bold text-[#0B1918]">
        Administrator access required
      </h1>
      <p className="mt-2 text-sm text-[#52635F]">
        You are currently signed in as <span className="font-semibold text-[#0B1918]">{email}</span>,
        which does not have the <code className="font-mono">admin</code> role in{" "}
        <code className="font-mono">public.users</code>.
      </p>
      <button
        type="button"
        onClick={handleSignOut}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0B1918] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#17302C] cursor-pointer"
      >
        <LogOut className="h-4 w-4" />
        <span>Sign out</span>
      </button>
    </div>
  );
}
