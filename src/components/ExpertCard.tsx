"use client";

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { Expert } from "@/lib/types";
import { ExpertAvatar } from "@/components/ExpertAvatar";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { useQuoteModal } from "@/components/QuoteContext";

export function ExpertCard({ expert }: { expert: Expert }) {
  const { openQuoteModal } = useQuoteModal();

  const primaryCategoryLabel = (() => {
    const slug = expert.categorySlugs[0];
    switch (slug) {
      case "web-database-security":
        return "Web & Database Security";
      case "network-security":
        return "Network Security";
      case "mobile-app-security":
        return "Mobile App Security";
      case "database-access":
        return "Database Access Assessments";
      case "crypto-recovery":
        return "Crypto Recovery";
      case "crypto-wallet-recovery":
        return "Crypto Wallet Recovery";
      default:
        return "Web & Database Security";
    }
  })();

  return (
    <article className="expert-card group flex flex-col justify-between rounded-2xl border border-[#DCE3DF] bg-white p-6">
      <div>
        {/* Top Row: Avatar + Verified + Rating */}
        <div className="flex items-start justify-between gap-3">
          <Link href={`/experts/${expert.slug}`} className="flex items-center gap-3.5">
            <ExpertAvatar name={expert.fullName} image={expert.profileImage} size="md" />
            <div>
              <h3 className="font-heading text-base font-bold text-[#0B1918] transition-colors group-hover:text-[#17302C]">
                {expert.fullName}
              </h3>
              {expert.verified && (
                <div className="mt-1">
                  <VerifiedBadge label="Verified expert" />
                </div>
              )}
            </div>
          </Link>

          <Link
            href={`/experts/${expert.slug}#reviews`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#DCE3DF] bg-[#F5F4EE] px-2.5 py-1 text-xs font-semibold text-[#0B1918] transition-colors hover:border-[#17302C]/30"
            title="View customer reviews"
          >
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            <span>{expert.rating > 0 ? expert.rating.toFixed(1) : "New"}</span>
            {expert.reviewCount > 0 && (
              <span className="font-normal text-[#52635F]">({expert.reviewCount})</span>
            )}
          </Link>
        </div>

        {/* Title & Summary */}
        <p className="mt-4 text-sm font-semibold text-[#17302C]">{expert.jobTitle}</p>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#52635F]">
          {expert.shortDescription}
        </p>

        {/* Skills / Category Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {expert.skills.slice(0, 3).map((skill) => (
            <Link
              key={skill}
              href={`/experts?q=${encodeURIComponent(skill)}`}
              className="rounded-md border border-[#DCE3DF] bg-[#F5F4EE] px-2.5 py-1 text-xs font-medium text-[#52635F] transition-colors hover:border-[#17302C]/40 hover:text-[#0B1918]"
            >
              {skill}
            </Link>
          ))}
        </div>
      </div>

      {/* Footer Actions: Primary Free quote + Secondary View profile */}
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#DCE3DF] pt-4">
        <button
          type="button"
          onClick={() =>
            openQuoteModal({
              expertId: expert.id,
              expertName: expert.fullName,
              defaultService: primaryCategoryLabel,
            })
          }
          className="primary-button rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
        >
          Free quote
        </button>

        <Link
          href={`/experts/${expert.slug}`}
          className="group/link inline-flex items-center gap-1 text-xs font-semibold text-[#0B1918] transition-colors hover:text-[#16835C]"
        >
          <span>View profile</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover/link:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
