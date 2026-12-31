"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, Shield, ShieldAlert, ShieldCheck } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AdminLoginClient({ hasAdmin }: { hasAdmin: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "setup">(
    hasAdmin ? "signin" : "setup"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("ResurgeHacker Admin");
  const [accessCode, setAccessCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSignIn(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setError("Supabase client is not configured.");
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleInitialSetup(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          fullName,
          accessCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to initialize admin account.");
        return;
      }

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (signInError) {
          setNotice("Admin account created. Please sign in now.");
          setMode("signin");
          return;
        }
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while creating admin account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#101B32] text-white">
          <Shield className="h-5 w-5 text-[#18B99A]" />
        </span>
        <div>
          <h1 className="font-heading text-xl font-bold text-[#17233A]">
            {mode === "setup"
              ? "Initialize Supabase Admin"
              : "Admin Authentication"}
          </h1>
          <p className="text-xs text-[#66748A]">
            Protected by Supabase Auth &amp; Role Verification
          </p>
        </div>
      </div>

      {!hasAdmin && (
        <div className="mt-5 flex rounded-lg border border-[#E2E8F0] bg-[#F3F6FC] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("setup");
              setError(null);
            }}
            className={`flex-1 rounded-md py-1.5 transition-colors cursor-pointer ${
              mode === "setup"
                ? "bg-white text-[#1769E8] shadow-sm"
                : "text-[#66748A]"
            }`}
          >
            First-Time Setup
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`flex-1 rounded-md py-1.5 transition-colors cursor-pointer ${
              mode === "signin"
                ? "bg-white text-[#1769E8] shadow-sm"
                : "text-[#66748A]"
            }`}
          >
            Sign In
          </button>
        </div>
      )}

      {mode === "setup" && !hasAdmin ? (
        <form onSubmit={handleInitialSetup} className="mt-6 space-y-4">
          <div className="rounded-xl border border-[#1769E8]/20 bg-[#F3F6FC] p-3 text-xs text-[#17233A]">
            No administrator exists in Supabase yet. Enter your setup code from{" "}
            <code className="font-mono">.env.local</code> to create the first
            Supabase Admin account.
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
              Admin full name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
              Admin email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@resurgehacker.com"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
              Admin setup access code
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66748A]" />
              <input
                type="password"
                required
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Enter ADMIN_ACCESS_CODE"
                className="w-full rounded-lg border border-[#E2E8F0] py-2.5 pl-9 pr-3.5 text-sm focus:border-[#1769E8] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#1769E8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1358C4] disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Creating Admin Account..." : "Create Admin & Sign In"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleSignIn} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-sm font-medium text-[#17233A]"
            >
              Administrator email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@resurgehacker.com"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none focus:ring-2 focus:ring-[#1769E8]/20"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-sm font-medium text-[#17233A]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none focus:ring-2 focus:ring-[#1769E8]/20"
            />
          </div>

          {notice && (
            <div className="flex items-center gap-2 rounded-lg border border-[#18B99A]/30 bg-[#18B99A]/10 px-3 py-2 text-xs font-medium text-[#0E856E]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1769E8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1358C4] disabled:opacity-60 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            <span>{loading ? "Signing in..." : "Sign in to Admin Dashboard"}</span>
          </button>
        </form>
      )}
    </div>
  );
}
