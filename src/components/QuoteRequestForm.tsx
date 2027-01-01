"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coins,
  Database,
  GlobeLock,
  Lock,
  Network,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Wallet,
} from "lucide-react";

const SERVICE_DISCIPLINES = [
  {
    name: "Web & Database Security",
    hint: "OWASP, SaaS, APIs & auth",
    icon: GlobeLock,
  },
  {
    name: "Network Security",
    hint: "Cloud, firewalls & perimeters",
    icon: Network,
  },
  {
    name: "Mobile App Security",
    hint: "iOS, Android & mobile APIs",
    icon: Smartphone,
  },
  {
    name: "Database Access Assessments",
    hint: "IAM, encryption & diagnostics",
    icon: Database,
  },
  {
    name: "Crypto Recovery",
    hint: "On-chain tracing & forensics",
    icon: Coins,
  },
  {
    name: "Crypto Wallet Recovery",
    hint: "Wallet files, hardware & multisig",
    icon: Wallet,
  },
] as const;

type ServiceName = (typeof SERVICE_DISCIPLINES)[number]["name"];

interface BranchConfig {
  question: string;
  multiSelect: boolean;
  options: string[];
  followUpLabel?: string;
  followUpPlaceholder?: string;
}

const BRANCH_CONFIG: Record<ServiceName, BranchConfig> = {
  "Web & Database Security": {
    question: "What are we assessing?",
    multiSelect: true,
    options: [
      "Marketing website / CMS",
      "Web application / SaaS",
      "REST or GraphQL API",
      "Database & auth layer",
    ],
  },
  "Network Security": {
    question: "What is your target environment?",
    multiSelect: false,
    options: [
      "Cloud infrastructure (AWS / GCP / Azure)",
      "Office / on-prem network",
      "VPN / firewall perimeter",
      "Hybrid environment",
    ],
  },
  "Mobile App Security": {
    question: "Which platforms are in scope?",
    multiSelect: true,
    options: [
      "iOS",
      "Android",
      "Both iOS & Android",
      "Mobile backend APIs",
    ],
  },
  "Database Access Assessments": {
    question: "What is the primary goal?",
    multiSelect: false,
    options: [
      "Privilege & IAM audit",
      "Encryption & posture review",
      "Emergency access-path diagnostics",
    ],
  },
  "Crypto Recovery": {
    question: "What type of incident occurred?",
    multiSelect: false,
    options: [
      "Unauthorised wallet transfer / exploit",
      "Misrouted transaction",
      "Smart-contract incident",
    ],
    followUpLabel:
      "Public transaction hash or network (optional — never private keys)",
    followUpPlaceholder: "e.g. ETH 0x... or BTC / SOL network",
  },
  "Crypto Wallet Recovery": {
    question: "What best describes the issue?",
    multiSelect: false,
    options: [
      "Corrupted wallet file",
      "Hardware device access issue",
      "Multisig coordination / advisory",
    ],
  },
};

const TIMELINE_OPTIONS = [
  "Urgent (within 24–48 hours)",
  "This week",
  "Within 2–4 weeks",
  "Flexible / Planning ahead",
];

const BUDGET_OPTIONS = [
  "Under $100",
  "$100–$500",
  "$500–$1,000",
  "Above $1,000",
  "Not sure yet — advise me",
];

export interface ExpertOption {
  id: string;
  fullName: string;
  jobTitle: string;
}

function normalizeDefaultService(input?: string): ServiceName {
  if (!input) return "Web & Database Security";
  if (input === "Database Access") return "Database Access Assessments";
  const found = SERVICE_DISCIPLINES.find((s) => s.name === input);
  return found ? found.name : "Web & Database Security";
}

type WorkflowStep =
  | "welcome"
  | "q1-service"
  | "q2-scope-branch"
  | "q3-specialist"
  | "q4-context"
  | "q5-timeline"
  | "q6-budget"
  | "q7-auth"
  | "q8-contact"
  | "disqualified"
  | "complete";

const NUMBERED_STEPS: WorkflowStep[] = [
  "q1-service",
  "q2-scope-branch",
  "q3-specialist",
  "q4-context",
  "q5-timeline",
  "q6-budget",
  "q7-auth",
  "q8-contact",
];

export function QuoteRequestForm({
  expertId,
  expertName,
  defaultService,
  availableExperts,
  onSuccess,
  onClose,
}: {
  expertId?: string | null;
  expertName?: string | null;
  defaultService?: string;
  availableExperts?: ExpertOption[];
  onSuccess?: () => void;
  onClose?: () => void;
}) {
  const hasPreselection = Boolean(expertId || defaultService);
  const [step, setStep] = useState<WorkflowStep>(
    expertId ? "q2-scope-branch" : defaultService ? "q2-scope-branch" : "welcome"
  );

  // Q1
  const [serviceCategory, setServiceCategory] = useState<ServiceName>(
    normalizeDefaultService(defaultService)
  );
  // Q2
  const [branchSelections, setBranchSelections] = useState<string[]>([]);
  const [cryptoTxRef, setCryptoTxRef] = useState("");
  // Q3
  const [specialistMode, setSpecialistMode] = useState<"match" | "specific">(
    expertId ? "specific" : "match"
  );
  const [selectedExpertId, setSelectedExpertId] = useState(expertId || "");
  const [fetchedExperts, setFetchedExperts] = useState<ExpertOption[]>([]);
  // Q4
  const [description, setDescription] = useState("");
  // Q5
  const [timeline, setTimeline] = useState(TIMELINE_OPTIONS[1]);
  // Q6
  const [budgetRange, setBudgetRange] = useState("Not sure yet — advise me");
  // Q7
  const [authorizationConfirmed, setAuthorizationConfirmed] = useState<boolean | null>(
    null
  );
  // Q8
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [company, setCompany] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (availableExperts && availableExperts.length > 0) return;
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
      ? [
          { id: expertId, fullName: expertName, jobTitle: "Selected specialist" },
          ...baseExpertsList,
        ]
      : baseExpertsList;

  const resolvedExpertName =
    expertsList.find((e) => e.id === selectedExpertId)?.fullName ||
    (selectedExpertId && selectedExpertId === expertId ? expertName : null);

  const branchConfig = BRANCH_CONFIG[serviceCategory];
  const currentStepIndex = NUMBERED_STEPS.indexOf(step);
  const progressPercent =
    currentStepIndex >= 0
      ? Math.round(((currentStepIndex + 1) / NUMBERED_STEPS.length) * 100)
      : step === "complete"
      ? 100
      : 0;

  function toggleBranchOption(option: string) {
    setError(null);
    if (branchConfig.multiSelect) {
      setBranchSelections((prev) =>
        prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
      );
    } else {
      setBranchSelections([option]);
    }
  }

  function goBack() {
    setError(null);
    if (step === "disqualified") {
      setStep("q7-auth");
      return;
    }
    const idx = NUMBERED_STEPS.indexOf(step);
    if (idx <= 0) {
      setStep("welcome");
    } else {
      setStep(NUMBERED_STEPS[idx - 1]);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!customerName.trim() || !customerEmail.trim()) {
      setError("Please enter your full name and email address.");
      return;
    }

    setSubmitting(true);

    const structuredLines = [
      `Target Scope (${serviceCategory}): ${
        branchSelections.length > 0 ? branchSelections.join(", ") : "Not specified"
      }`,
      cryptoTxRef.trim() ? `Public Tx / Network Ref: ${cryptoTxRef.trim()}` : null,
      `Timeline: ${timeline}`,
      company.trim() ? `Organisation: ${company.trim()}` : null,
      "",
      description.trim(),
    ].filter((line): line is string => line !== null);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          expertId:
            specialistMode === "specific" && selectedExpertId
              ? selectedExpertId
              : null,
          serviceCategory,
          description: structuredLines.join("\n"),
          budgetRange,
          authorizationConfirmed: Boolean(authorizationConfirmed),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit assessment request.");
        return;
      }
      setSubmittedId(data.quote?.id || "SUBMITTED");
      setStep("complete");
      if (onSuccess) onSuccess();
    } catch {
      setError("Network error while submitting request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const firstName = customerName.trim().split(/\s+/)[0] || "there";

  return (
    <div className="space-y-6">
      {/* Progress bar for active questions */}
      {currentStepIndex >= 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#52635F]">
            <span>
              Step {currentStepIndex + 1} of {NUMBERED_STEPS.length}
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F5F4EE]">
            <div
              className="h-full rounded-full bg-[#16835C] transition-all duration-300 ease-[cubic-bezier(.2,.7,.2,1)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Preselection Pill */}
      {(hasPreselection || resolvedExpertName) &&
        step !== "welcome" &&
        step !== "complete" &&
        step !== "disqualified" && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#C5E4D6] bg-[#EDF7F2] px-3.5 py-2 text-xs text-[#166E4E]">
            <UserCheck className="h-4 w-4 shrink-0 text-[#16835C]" />
            <span>
              Discipline: <strong className="text-[#0B1918]">{serviceCategory}</strong>
            </span>
            {resolvedExpertName && specialistMode === "specific" && (
              <>
                <span aria-hidden="true">•</span>
                <span>
                  Specialist:{" "}
                  <strong className="text-[#0B1918]">{resolvedExpertName}</strong>
                </span>
              </>
            )}
          </div>
        )}

      {/* WELCOME SCREEN */}
      {step === "welcome" && (
        <div className="space-y-5 py-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C5E4D6] bg-[#EDF7F2] px-3 py-1 text-xs font-semibold text-[#166E4E]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#16835C]" />
            Authorised Security Scoping
          </div>
          <div>
            <h3 className="font-heading text-2xl font-bold tracking-tight text-[#0B1918] sm:text-3xl">
              Request a Scoped Security Assessment
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#52635F] sm:text-base">
              Tell us what you need protected or investigated. Verified specialists
              respond within 24 hours with a fixed-scope proposal.
            </p>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-[#DCE3DF] bg-[#F5F4EE] p-3.5 text-xs text-[#52635F]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#17302C]" />
            <span>
              <strong className="text-[#0B1918]">Zero-Credential Policy:</strong> Never
              enter passwords, private keys, or seed phrases.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setStep("q1-service")}
            className="primary-button inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold cursor-pointer"
          >
            <span>Start Scoping</span>
            <ArrowRight className="btn-arrow h-4 w-4" />
          </button>
        </div>
      )}

      {/* Q1: SERVICE DISCIPLINE */}
      {step === "q1-service" && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16835C]">
              01 · Service Discipline
            </p>
            <h3 className="mt-1 font-heading text-xl font-bold text-[#0B1918]">
              Which security service do you need?
            </h3>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {SERVICE_DISCIPLINES.map((item) => {
              const Icon = item.icon;
              const selected = serviceCategory === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => {
                    if (serviceCategory !== item.name) {
                      setBranchSelections([]);
                      setCryptoTxRef("");
                    }
                    setServiceCategory(item.name);
                    setStep("q2-scope-branch");
                  }}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    selected
                      ? "border-[#17302C] bg-[#17302C] text-white shadow-sm"
                      : "border-[#DCE3DF] bg-[#F5F4EE] text-[#0B1918] hover:border-[#16835C] hover:bg-white"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      selected
                        ? "bg-[#0B1918] text-[#55E6B0]"
                        : "bg-white text-[#17302C] border border-[#DCE3DF]"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <p className="font-heading text-sm font-bold">{item.name}</p>
                    <p
                      className={`mt-0.5 text-xs ${
                        selected ? "text-[#B8C7C3]" : "text-[#52635F]"
                      }`}
                    >
                      {item.hint}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Q2: LOGIC-BRANCHED SCOPING QUESTION */}
      {step === "q2-scope-branch" && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16835C]">
              02 · {serviceCategory}
            </p>
            <h3 className="mt-1 font-heading text-xl font-bold text-[#0B1918]">
              {branchConfig.question}
            </h3>
            <p className="mt-1 text-xs text-[#52635F]">
              {branchConfig.multiSelect
                ? "Select all that apply."
                : "Choose the closest match."}
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {branchConfig.options.map((opt) => {
              const selected = branchSelections.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleBranchOption(opt)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all cursor-pointer ${
                    selected
                      ? "border-[#17302C] bg-[#17302C] text-[#55E6B0]"
                      : "border-[#DCE3DF] bg-[#F5F4EE] text-[#0B1918] hover:border-[#16835C] hover:bg-white"
                  }`}
                >
                  <span>{opt}</span>
                  {selected && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {branchConfig.followUpLabel && (
            <div className="pt-1">
              <label
                htmlFor="scope-crypto-ref"
                className="mb-1.5 block text-xs font-medium text-[#0B1918]"
              >
                {branchConfig.followUpLabel}
              </label>
              <input
                id="scope-crypto-ref"
                type="text"
                value={cryptoTxRef}
                onChange={(e) => setCryptoTxRef(e.target.value)}
                placeholder={branchConfig.followUpPlaceholder}
                className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] placeholder:text-[#52635F]/70 focus:border-[#16835C] focus:outline-none"
              />
            </div>
          )}

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52635F] hover:text-[#0B1918] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (branchSelections.length === 0) {
                  setError("Please select at least one option to continue.");
                  return;
                }
                setError(null);
                setStep("q3-specialist");
              }}
              className="primary-button inline-flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="btn-arrow h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Q3: SPECIALIST PREFERENCE */}
      {step === "q3-specialist" && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16835C]">
              03 · Specialist Preference
            </p>
            <h3 className="mt-1 font-heading text-xl font-bold text-[#0B1918]">
              Do you already have a ResurgeHacker specialist in mind?
            </h3>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setSpecialistMode("match");
                setSelectedExpertId("");
                setError(null);
              }}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all cursor-pointer ${
                specialistMode === "match"
                  ? "border-[#17302C] bg-[#17302C] text-[#55E6B0]"
                  : "border-[#DCE3DF] bg-[#F5F4EE] text-[#0B1918] hover:border-[#16835C] hover:bg-white"
              }`}
            >
              <span>
                Match me with the best available verified expert (Recommended)
              </span>
              {specialistMode === "match" && (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setSpecialistMode("specific");
                setError(null);
              }}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all cursor-pointer ${
                specialistMode === "specific"
                  ? "border-[#17302C] bg-[#17302C] text-[#55E6B0]"
                  : "border-[#DCE3DF] bg-[#F5F4EE] text-[#0B1918] hover:border-[#16835C] hover:bg-white"
              }`}
            >
              <span>Yes, I’d like to request a specific expert</span>
              {specialistMode === "specific" && (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
            </button>
          </div>

          {specialistMode === "specific" && (
            <div>
              <label
                htmlFor="quote-expert"
                className="mb-1.5 block text-xs font-medium text-[#0B1918]"
              >
                Choose a verified specialist from our directory
              </label>
              <select
                id="quote-expert"
                value={selectedExpertId}
                onChange={(e) => {
                  setSelectedExpertId(e.target.value);
                  setError(null);
                }}
                className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B1918] focus:border-[#16835C] focus:outline-none"
              >
                <option value="">Select an expert...</option>
                {expertsList.map((exp) => (
                  <option key={exp.id} value={exp.id}>
                    {exp.fullName} — {exp.jobTitle}
                  </option>
                ))}
              </select>
            </div>
          )}

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52635F] hover:text-[#0B1918] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (specialistMode === "specific" && !selectedExpertId) {
                  setError("Please select an expert or choose Recommended match.");
                  return;
                }
                setError(null);
                setStep("q4-context");
              }}
              className="primary-button inline-flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="btn-arrow h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Q4: SCOPE & CONTEXT */}
      {step === "q4-context" && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16835C]">
              04 · Scope &amp; Context
            </p>
            <h3 className="mt-1 font-heading text-xl font-bold text-[#0B1918]">
              Briefly describe your target environment, timeline, and goals.
            </h3>
          </div>

          <textarea
            rows={4}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setError(null);
            }}
            placeholder="Example: Staging SaaS app (~25 endpoints), launching next month, need OWASP testing before release. Do not include passwords or seed phrases."
            className="w-full rounded-xl border border-[#DCE3DF] bg-white p-4 text-sm text-[#0B1918] placeholder:text-[#52635F]/75 focus:border-[#16835C] focus:outline-none"
          />

          <div className="flex items-start gap-2.5 rounded-xl border border-[#DCE3DF] bg-[#F5F4EE] p-3 text-xs text-[#52635F]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#17302C]" />
            <span>
              Never share passwords, private keys, or 12/24-word recovery phrases.
            </span>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52635F] hover:text-[#0B1918] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (description.trim().length < 10) {
                  setError("Please provide a brief description of your scope (at least 10 characters).");
                  return;
                }
                setError(null);
                setStep("q5-timeline");
              }}
              className="primary-button inline-flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="btn-arrow h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Q5: TIMELINE / URGENCY */}
      {step === "q5-timeline" && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16835C]">
              05 · Timeline
            </p>
            <h3 className="mt-1 font-heading text-xl font-bold text-[#0B1918]">
              How soon do you want to start?
            </h3>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {TIMELINE_OPTIONS.map((opt) => {
              const selected = timeline === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setTimeline(opt);
                    setStep("q6-budget");
                  }}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all cursor-pointer ${
                    selected
                      ? "border-[#17302C] bg-[#17302C] text-[#55E6B0]"
                      : "border-[#DCE3DF] bg-[#F5F4EE] text-[#0B1918] hover:border-[#16835C] hover:bg-white"
                  }`}
                >
                  <span>{opt}</span>
                  {selected && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52635F] hover:text-[#0B1918] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </div>
        </div>
      )}

      {/* Q6: BUDGET RANGE */}
      {step === "q6-budget" && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16835C]">
              06 · Budget Range
            </p>
            <h3 className="mt-1 font-heading text-xl font-bold text-[#0B1918]">
              What is your estimated budget range?
            </h3>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {BUDGET_OPTIONS.map((opt) => {
              const selected = budgetRange === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setBudgetRange(opt);
                    setStep("q7-auth");
                  }}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all cursor-pointer ${
                    selected
                      ? "border-[#17302C] bg-[#17302C] text-[#55E6B0]"
                      : "border-[#DCE3DF] bg-[#F5F4EE] text-[#0B1918] hover:border-[#16835C] hover:bg-white"
                  }`}
                >
                  <span>{opt}</span>
                  {selected && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52635F] hover:text-[#0B1918] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </div>
        </div>
      )}

      {/* Q7: WRITTEN AUTHORISATION GATE */}
      {step === "q7-auth" && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16835C]">
              07 · Authorisation Gate
            </p>
            <h3 className="mt-1 font-heading text-xl font-bold text-[#0B1918]">
              Do you confirm that you own the target system/digital asset, or hold
              formal written authorisation to request this assessment?
            </h3>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setAuthorizationConfirmed(true);
                setStep("q8-contact");
              }}
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all cursor-pointer ${
                authorizationConfirmed === true
                  ? "border-[#17302C] bg-[#17302C] text-[#55E6B0]"
                  : "border-[#DCE3DF] bg-[#F5F4EE] text-[#0B1918] hover:border-[#16835C] hover:bg-white"
              }`}
            >
              <span>Yes, I hold ownership or written authorisation</span>
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthorizationConfirmed(false);
                setStep("disqualified");
              }}
              className="flex w-full items-center justify-between rounded-xl border border-[#DCE3DF] bg-[#F5F4EE] px-4 py-3.5 text-left text-sm font-medium text-[#52635F] transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer"
            >
              <span>No, I do not hold ownership or written authorisation</span>
            </button>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52635F] hover:text-[#0B1918] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </div>
        </div>
      )}

      {/* DISQUALIFIED / POLICY SCREEN */}
      {step === "disqualified" && (
        <div className="space-y-4 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-center gap-2.5 text-amber-800">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <h3 className="font-heading text-lg font-bold">
              Authorisation Required
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-amber-900/90">
            ResurgeHacker strictly facilitates lawful, authorised cybersecurity
            assessments and forensic diagnostics. Specialists cannot engage without
            confirmed asset ownership or formal written permission.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Go back
            </button>
            <Link
              href="/about#verification"
              onClick={() => onClose?.()}
              className="text-xs font-semibold text-amber-900 underline"
            >
              Read our verification policy
            </Link>
          </div>
        </div>
      )}

      {/* Q8: CONTACT DETAILS */}
      {step === "q8-contact" && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16835C]">
              08 · Proposal Delivery
            </p>
            <h3 className="mt-1 font-heading text-xl font-bold text-[#0B1918]">
              Where should we send your scoped proposal?
            </h3>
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
                placeholder="you@company.com"
                className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] placeholder:text-[#52635F]/70 focus:border-[#16835C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="quote-company"
              className="mb-1.5 block text-sm font-medium text-[#0B1918]"
            >
              Company / Organisation{" "}
              <span className="font-normal text-[#52635F]">(optional)</span>
            </label>
            <input
              id="quote-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Organisation name"
              className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] placeholder:text-[#52635F]/70 focus:border-[#16835C] focus:outline-none"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52635F] hover:text-[#0B1918] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="primary-button inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold shadow-sm disabled:opacity-60 cursor-pointer"
            >
              <span>
                {submitting ? "Submitting scope..." : "Submit Assessment Scope"}
              </span>
              <ArrowRight className="btn-arrow h-4 w-4" />
            </button>
          </div>
        </form>
      )}

      {/* ENDING SCREEN */}
      {step === "complete" && (
        <div className="rounded-2xl border border-[#C5E4D6] bg-[#EDF7F2] p-6 text-center sm:p-8">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#17302C] text-[#55E6B0]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="font-heading text-xl font-bold text-[#0B1918]">
            Assessment scope received
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#52635F]">
            Thank you, <strong className="text-[#0B1918]">{firstName}</strong>.{" "}
            {resolvedExpertName
              ? `Your request for ${resolvedExpertName} (${serviceCategory}) `
              : `Our security team is reviewing your scope for ${serviceCategory} `}
            under reference{" "}
            <span className="font-mono font-semibold text-[#0B1918]">
              {submittedId}
            </span>
            . Expect a transparent proposal within our 24-hour response goal.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/experts"
              onClick={() => onClose?.()}
              className="primary-button inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              <span>Browse Verified Experts</span>
              <ArrowRight className="btn-arrow h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedId(null);
                setBranchSelections([]);
                setDescription("");
                setAuthorizationConfirmed(null);
                setStep("welcome");
              }}
              className="rounded-lg border border-[#DCE3DF] bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1918] hover:border-[#16835C] cursor-pointer"
            >
              Start another scope
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
