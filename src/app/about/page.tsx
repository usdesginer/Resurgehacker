import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  CreditCard,
  FileCheck2,
  Lock,
  ShieldCheck,
  Star,
} from "lucide-react";
import { getPlatformSettings } from "@/lib/data/store";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";

export const metadata: Metadata = {
  title: "About & Verification",
  description:
    "Learn how ResurgeHacker vets cybersecurity experts, enforces written authorisation, and protects client scope confidentiality.",
};

async function AboutHero() {
  const settings = await getPlatformSettings();
  return (
    <section className="relative overflow-hidden bg-[#0B1918] py-16 text-white sm:py-20">
      <Image
        src={settings.trustImageUrl}
        alt="ResurgeHacker enterprise security standards"
        fill
        priority
        unoptimized
        className="object-cover opacity-25"
      />
      <div
        className="absolute inset-0 bg-[#17302C]/65 mix-blend-color"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0B1918] via-[#0B1918]/90 to-[#17302C]/80"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <span className="section-eyebrow text-[#9AC5B8]">About ResurgeHacker</span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Cybersecurity experts. Verified skills. Trusted protection.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#B8C7C3] sm:text-lg">
          ResurgeHacker connects businesses and individuals with vetted cybersecurity
          specialists under strict identity verification, written scope agreements, and
          transparent reporting.
        </p>
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <>
      <Suspense fallback={<div className="h-72 bg-[#0B1918]" />}>
        <AboutHero />
      </Suspense>

      <section id="verification" className="bg-[#F5F4EE] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="section-eyebrow text-[#16835C]">
              Verification Framework
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-[#0B1918]">
              How we protect every engagement
            </h2>
            <p className="mt-2 text-sm text-[#52635F] sm:text-base">
              Every listing on ResurgeHacker passes a four-pillar trust check before
              receiving quotes.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[
              {
                icon: BadgeCheck,
                title: "1. Identity & Credential Verification",
                body: "Specialists undergo government ID verification, professional certification validation (such as OSCP, CISSP, GMOB, or CCFE), and work history screening before appearing in the verified directory.",
              },
              {
                icon: FileCheck2,
                title: "2. Written Authorisation & Scope",
                body: "No technical assessment or forensic trace begins without explicit owner confirmation, defined target boundaries, and agreed rules of engagement.",
              },
              {
                icon: CreditCard,
                title: "3. Transparent Proposals & Milestones",
                body: "Experts provide clear quote proposals detailing deliverables, timelines, and agreed fees upfront—eliminating guesswork before work begins.",
              },
              {
                icon: Star,
                title: "4. Moderated Client Reviews",
                body: "Ratings and written feedback are tied to completed engagements and moderated for authenticity so buyers can compare experts with confidence.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#DCE3DF] bg-white p-7 shadow-sm"
              >
                <item.icon className="h-7 w-7 text-[#16835C]" />
                <h3 className="mt-4 font-heading text-lg font-bold text-[#0B1918]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52635F]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-[#DCE3DF] bg-white p-7 shadow-sm">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#17302C] text-[#55E6B0]">
                  <Lock className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#0B1918]">
                    Zero-Credential Request Policy
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-[#52635F]">
                    ResurgeHacker never requests passwords, private keys, recovery seed
                    phrases, or unrestricted account access in quote forms. We only
                    support lawful, authorised security assessments and diagnostics.
                  </p>
                </div>
              </div>
              <Link
                href="/experts"
                className="primary-button inline-flex shrink-0 items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
              >
                <ShieldCheck className="h-4 w-4" />
                Browse Verified Experts
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FinalCtaBanner />
    </>
  );
}
