import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  getCategoriesWithCounts,
  getExperts,
  getPlatformSettings,
} from "@/lib/data/store";
import { ExpertsDirectoryClient } from "@/components/ExpertsDirectoryClient";
import { CategoryCard } from "@/components/CategoryCard";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";

export const metadata: Metadata = {
  title: "Find Experts",
  description:
    "Browse verified cybersecurity professionals, compare ratings and certifications, and request a free quote.",
};

async function ExpertsDirectoryLoader({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const initialQuery = sp.q || "";
  const initialCategory = sp.category || "all";
  const initialSort =
    sp.sort === "most-reviewed" || sp.sort === "newest" ? sp.sort : "top-rated";

  const [experts, categories, settings] = await Promise.all([
    getExperts({ includeUnverified: false }),
    getCategoriesWithCounts(),
    getPlatformSettings(),
  ]);

  return (
    <>
      {/* Page Introduction Hero */}
      <section className="relative overflow-hidden bg-[#0B1918] py-14 text-white sm:py-18">
        <Image
          src={settings.directoryBannerUrl}
          alt="Cybersecurity directory network background"
          fill
          priority
          unoptimized
          className="object-cover opacity-30"
        />
        <div
          className="absolute inset-0 bg-[#17302C]/65 mix-blend-color"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0B1918] via-[#0B1918]/90 to-[#17302C]/80"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-[#B8C7C3]"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#52635F]" />
            <span className="text-white">Find Experts</span>
          </nav>

          <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Security Services
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#B8C7C3]">
            Browse trusted cybersecurity professionals. Find the right expert for your
            needs.
          </p>
        </div>
      </section>

      <section className="bg-[#F5F4EE] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ExpertsDirectoryClient
            initialExperts={experts}
            categories={categories}
            initialQuery={initialQuery}
            initialCategory={initialCategory}
            initialSort={initialSort}
          />
        </div>
      </section>

      {/* Category Exploration */}
      <section className="border-t border-[#DCE3DF] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div>
            <span className="section-eyebrow text-[#16835C]">
              Explore Disciplines
            </span>
            <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-[#0B1918] sm:text-3xl">
              Browse cybersecurity categories
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#52635F]">
              Explore authorised security disciplines and jump straight to specialists in
              each practice area.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                hrefMode="category-page"
                compact
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default function ExpertsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  return (
    <>
      <Suspense
        fallback={
          <div className="bg-[#0B1918] py-20 text-center text-sm text-[#B8C7C3]">
            Loading verified cybersecurity experts...
          </div>
        }
      >
        <ExpertsDirectoryLoader searchParams={searchParams} />
      </Suspense>

      <FinalCtaBanner />
    </>
  );
}
