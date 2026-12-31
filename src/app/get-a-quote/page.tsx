import { Suspense } from "react";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { getMarketplaceData } from "@/lib/data/store";
import { QuoteRequestForm } from "@/components/QuoteRequestForm";

export const metadata: Metadata = {
  title: "Get a Quote",
  description:
    "Request a free, scoped cybersecurity quote from verified ResurgeHacker experts.",
};

async function QuotePageLoader({
  searchParams,
}: {
  searchParams: Promise<{ expert?: string; service?: string }>;
}) {
  const sp = await searchParams;
  const db = await getMarketplaceData();
  const verifiedExperts = db.experts
    .filter((e) => e.verified)
    .map((e) => ({
      id: e.id,
      fullName: e.fullName,
      jobTitle: e.jobTitle,
    }));
  const matchedExpert = sp.expert
    ? db.experts.find((e) => e.id === sp.expert || e.slug === sp.expert)
    : undefined;

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm sm:p-10">
      <div className="mb-6">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#C5E4D6] bg-[#EDF7F2] px-3 py-1 text-xs font-semibold text-[#166E4E]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#16835C]" />
          Free Scoped Proposal
        </div>
        <h2 className="font-heading text-2xl font-bold text-[#0B1918]">
          Request a free quote
        </h2>
        <p className="mt-1 text-sm text-[#52635F]">
          Pick a verified specialist or submit your requirements to receive a scoped
          proposal.
        </p>
      </div>

      <QuoteRequestForm
        expertId={matchedExpert?.id}
        expertName={matchedExpert?.fullName}
        defaultService={sp.service}
        availableExperts={verifiedExperts}
      />
    </div>
  );
}

export default function GetAQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ expert?: string; service?: string }>;
}) {
  return (
    <>
      <section className="bg-[#0B1918] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <span className="section-eyebrow text-[#9AC5B8]">Start an Engagement</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">
            Get a Security Quote
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#B8C7C3] sm:text-base">
            Outline your target systems or forensic needs and receive an authorised
            proposal within 24 hours.
          </p>
        </div>
      </section>

      <section className="bg-[#F5F4EE] py-12 sm:py-16">
        <div className="px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="mx-auto max-w-3xl rounded-2xl border border-[#DCE3DF] bg-white p-10 text-center text-sm text-[#52635F]">
                Loading quote request form...
              </div>
            }
          >
            <QuotePageLoader searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
