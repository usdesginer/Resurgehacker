"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Lock, ShieldAlert, UserCheck } from "lucide-react";

const SERVICE_OPTIONS = [
  "Web & Database Security",
  "Network Security",
  "Mobile App Security",
  "Database Access Assessments",
  "Crypto Recovery",
  "Crypto Wallet Recovery",
];

const BUDGET_OPTIONS = [
  "Under $100",
  "$100–$500",
  "$500–$1,000",
  "Above $1,000",
  "Not sure yet",
];

export interface ExpertOption {
  id: string;
  fullName: string;
  jobTitle: string;
}

function normalizeDefaultService(input?: string): string {
  if (!input) return SERVICE_OPTIONS[0];
  if (input === "Database Access") return "Database Access Assessments";
  return SERVICE_OPTIONS.includes(input) ? input : SERVICE_OPTIONS[0];
}

export function QuoteRequestForm({
  expertId,
  expertName,
  defaultService,
  availableExperts,
  onSuccess,
}: {
  expertId?: string | null;
  expertName?: string | null;
  defaultService?: string;
  availableExperts?: ExpertOption[];
  onSuccess?: () => void;
}) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [selectedExpertId, setSelectedExpertId] = useState(expertId || "");
  const [fetchedExperts, setFetchedExperts] = useState<ExpertOption[]>([]);
  const [serviceCategory, setServiceCategory] = useState(
    normalizeDefaultService(defaultService)
  );
  const [description, setDescription] = useState("");
  const [budgetRange, setBudgetRange] = useState("Not sure yet");
  const [authorizationConfirmed, setAuthorizationConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (availableExperts && availableExperts.length > 0) {
      return;
    }
    let active = true;
    fetch("/api/experts")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.experts)) {
          setFetchedExperts(
            data.experts.map((e: ExpertOption) => ({
              id: e.id,
              fullName: e.fullName,
              jobTitle: e.jobTitle,
            }))
          );
        }
      })
      .catch(() => {
        // Non-blocking fallback
      });
    return () => {
      active = false;
    };
  }, [availableExperts]);

  const baseExpertsList =
    availableExperts && availableExperts.length > 0
      ? availableExperts
      : fetchedExperts;

  const expertsList =
    expertId &&
    expertName &&
    !baseExpertsList.some((e) => e.id === expertId)
      ? [{ id: expertId, fullName: expertName, jobTitle: "Selected expert" }, ...baseExpertsList]
      : baseExpertsList;

  const resolvedExpertName =
    expertsList.find((e) => e.id === selectedExpertId)?.fullName ||
    (selectedExpertId && selectedExpertId === expertId ? expertName : null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          expertId: selectedExpertId || null,
          serviceCategory,
          description,
          budgetRange,
          authorizationConfirmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit quote request.");
        return;
      }
      setSubmittedId(data.quote?.id || "SUBMITTED");
      if (onSuccess) onSuccess();
    } catch {
      setError("Network error while submitting quote request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div className="rounded-2xl border border-[#C5E4D6] bg-[#EDF7F2] p-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#17302C] text-[#55E6B0]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="font-heading text-lg font-bold text-[#0B1918]">
          Quote request received
        </h3>
        <p className="mt-2 text-sm text-[#52635F]">
          {resolvedExpertName
            ? `Your request for ${resolvedExpertName} has been logged under reference `
            : "Our security team has logged your request under reference "}
          <span className="font-mono font-semibold text-[#0B1918]">
            {submittedId}
          </span>
          . Expect a scoped proposal within our 24-hour response goal.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedId(null);
            setDescription("");
            setAuthorizationConfirmed(false);
          }}
          className="primary-button mt-5 inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
        >
          Submit another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {resolvedExpertName && (
        <div className="flex items-center gap-2 rounded-xl border border-[#C5E4D6] bg-[#EDF7F2] px-3.5 py-2.5 text-xs font-medium text-[#166E4E]">
          <UserCheck className="h-4 w-4 shrink-0 text-[#16835C]" />
          <span>
            Preselected specialist:{" "}
            <strong className="font-semibold text-[#0B1918]">
              {resolvedExpertName}
            </strong>
          </span>
        </div>
      )}

      <div>
        <label
          htmlFor="quote-expert"
          className="mb-1.5 block text-sm font-medium text-[#0B1918]"
        >
          Choose a verified expert
        </label>
        <select
          id="quote-expert"
          value={selectedExpertId}
          onChange={(e) => setSelectedExpertId(e.target.value)}
          className="w-full rounded-lg border border-[#DCE3DF] bg-[#F5F4EE] px-3.5 py-2.5 text-sm font-medium text-[#0B1918] focus:border-[#16835C] focus:bg-white focus:outline-none"
        >
          <option value="">Any available verified expert (Recommended match)</option>
          {expertsList.map((exp) => (
            <option key={exp.id} value={exp.id}>
              {exp.fullName} — {exp.jobTitle}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="quote-name"
            className="mb-1.5 block text-sm font-medium text-[#0B1918]"
          >
            Full name
          </label>
          <input
            id="quote-name"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Enter your name"
            className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] placeholder:text-[#52635F]/70 focus:border-[#16835C] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="quote-email"
            className="mb-1.5 block text-sm font-medium text-[#0B1918]"
          >
            Email address
          </label>
          <input
            id="quote-email"
            type="email"
            required
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] placeholder:text-[#52635F]/70 focus:border-[#16835C] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="quote-service"
            className="mb-1.5 block text-sm font-medium text-[#0B1918]"
          >
            Service required
          </label>
          <select
            id="quote-service"
            value={serviceCategory}
            onChange={(e) => setServiceCategory(e.target.value)}
            className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
          >
            {SERVICE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="quote-budget"
            className="mb-1.5 block text-sm font-medium text-[#0B1918]"
          >
            Budget range <span className="font-normal text-[#52635F]">(optional)</span>
          </label>
          <select
            id="quote-budget"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="quote-desc"
          className="mb-1.5 block text-sm font-medium text-[#0B1918]"
        >
          Describe your project
        </label>
        <textarea
          id="quote-desc"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Briefly explain what you need help with, target environment, and desired timeline..."
          className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] placeholder:text-[#52635F]/70 focus:border-[#16835C] focus:outline-none"
        />
      </div>

      <div className="rounded-xl border border-[#DCE3DF] bg-[#F5F4EE] p-3.5 text-xs text-[#52635F]">
        <div className="flex items-start gap-2.5">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#17302C]" />
          <p>
            <strong className="text-[#0B1918]">Security reminder:</strong> Never enter
            passwords, private keys, recovery seed phrases, or unrestricted credentials.
            ResurgeHacker only arranges legitimate, authorised assessments.
          </p>
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#0B1918] cursor-pointer">
        <input
          type="checkbox"
          checked={authorizationConfirmed}
          onChange={(e) => setAuthorizationConfirmed(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#DCE3DF] accent-[#16835C]"
        />
        <span>
          I confirm that I own the target system/digital asset or hold formal written
          authorisation to request this security assessment.
        </span>
      </label>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="primary-button w-full rounded-lg px-5 py-3 text-sm font-semibold shadow-sm disabled:opacity-60 cursor-pointer"
      >
        {submitting ? "Submitting request..." : "Submit quote request"}
      </button>
    </form>
  );
}
