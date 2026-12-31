import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  FileCheck2,
  Quote,
  Star,
} from "lucide-react";
import {
  getCategoriesWithCounts,
  getExperts,
  getMarketplaceData,
  getMarketplaceStats,
} from "@/lib/data/store";
import { DEFAULT_PLATFORM_SETTINGS } from "@/lib/constants";
import { HeroSearchForm } from "@/components/HeroSearchForm";
import { HeroImageSlider, type HeroSlide } from "@/components/HeroImageSlider";
import { CategoryCard } from "@/components/CategoryCard";
import { ExpertCard } from "@/components/ExpertCard";
import { FaqAccordion } from "@/components/FaqAccordion";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";
import { RevealSection } from "@/components/RevealSection";

async function DynamicHomepageContent() {
  const [categories, experts, stats, db] = await Promise.all([
    getCategoriesWithCounts(),
    getExperts({ sort: "top-rated" }),
    getMarketplaceStats(),
    getMarketplaceData(),
  ]);

  const topExperts = experts.slice(0, 6);
  const approvedReviews = db.reviews.filter(
    (r) => r.moderationStatus === "approved"
  );
  const leadReview = approvedReviews[2] || approvedReviews[0];
  const supportingReviews = approvedReviews
    .filter((r) => r.id !== leadReview?.id)
    .slice(0, 3);
  const publishedFaqs = db.faqItems
    .filter((f) => f.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const primaryHeroImage =
    db.platformSettings.heroImageUrl &&
    db.platformSettings.heroImageUrl !== DEFAULT_PLATFORM_SETTINGS.heroImageUrl
      ? db.platformSettings.heroImageUrl
      : db.platformSettings.trustImageUrl;

  const secondaryHeroImage =
    primaryHeroImage === db.platformSettings.heroImageUrl
      ? db.platformSettings.trustImageUrl
      : db.platformSettings.heroImageUrl;

  const heroSlides: HeroSlide[] = [
    {
      src: primaryHeroImage,
      alt: "High-security enterprise server room infrastructure",
      eyebrow: "Authorised Engagements Only",
      caption:
        "Every specialist is identity-checked and works strictly under written owner scope.",
    },
    {
      src: secondaryHeroImage,
      alt: "Cybersecurity operations and monitoring center",
      eyebrow: "Verified Security Operations",
      caption:
        "Scoping, vulnerability reporting, and remediation reviewed by vetted practitioners.",
    },
    {
      src: db.platformSettings.directoryBannerUrl,
      alt: "Network architecture and digital perimeter security",
      eyebrow: "Zero-Credential Standard",
      caption:
        "ResurgeHacker never requests passwords, private keys, or seed phrases in quote forms.",
    },
  ].filter(
    (slide, index, arr) =>
      Boolean(slide.src) && arr.findIndex((s) => s.src === slide.src) === index
  );

  const formattedRating =
    stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)}/5` : "—";

  return (
    <>
      {/* SECTION 1: Hero + Search + Server Room */}
      <section className="relative overflow-hidden bg-[#0B1918]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
          {/* Left: Headline, Search, Quiet Metrics */}
          <div className="lg:col-span-7">
            <div className="hero-headline">
              <span className="section-eyebrow inline-block text-[#9AC5B8]">
                Cybersecurity Marketplace
              </span>
              <h1 className="mt-4 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                Expert hackers. On your side.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B8C7C3] sm:text-lg">
                Find verified cybersecurity professionals to protect your websites,
                applications, networks and digital assets.
              </p>
            </div>

            <HeroSearchForm />

            <dl className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/10 pt-6">
              <div>
                <dt className="text-xs font-medium text-[#9FB2AD]">Verified experts</dt>
                <dd className="mt-0.5 font-heading text-2xl font-bold text-white">
                  {stats.totalExperts}
                </dd>
              </div>
              <div className="hidden h-8 w-px bg-white/10 sm:block" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-[#9FB2AD]">Average rating</dt>
                <dd className="mt-0.5 font-heading text-2xl font-bold text-white">
                  {formattedRating}
                </dd>
              </div>
              <div className="hidden h-8 w-px bg-white/10 sm:block" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-[#9FB2AD]">Response goal</dt>
                <dd className="mt-0.5 font-heading text-2xl font-bold text-white">
                  {stats.responseGoal}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right: Sliding server-room & security operations photography with dark green overlay */}
          <div className="lg:col-span-5">
            <HeroImageSlider slides={heroSlides} />
          </div>
        </div>
      </section>

      {/* SECTION 2: Service Cards */}
      <section className="bg-[#F5F4EE] py-16 sm:py-20">
        <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="section-eyebrow text-[#16835C]">
                Authorised Services
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0B1918]">
                Browse by what you need
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#52635F] sm:text-base">
                Select a security discipline to filter verified specialists ready to
                review your scope.
              </p>
            </div>
            <Link
              href="/experts"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1918] transition-colors hover:text-[#16835C]"
            >
              <span>Explore all services</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {categories.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#DCE3DF] bg-white p-10 text-center text-sm text-[#52635F]">
              No service categories configured yet. Add categories from the Admin Dashboard.
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <CategoryCard key={cat.id} category={cat} hrefMode="directory" />
              ))}
            </div>
          )}
        </RevealSection>
      </section>

      {/* SECTION 3: Trust and verification */}
      <section className="relative overflow-hidden bg-[#0B1918] py-16 text-white sm:py-20">
        <RevealSection className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="section-eyebrow text-[#9AC5B8]">
              Trust &amp; Governance
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Every expert is vetted. Every job is authorised.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#B8C7C3]">
              A professional security marketplace built around identity checks, written
              authorisation, and responsible work.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#17302C] p-5">
                <BadgeCheck className="h-5 w-5 text-[#55E6B0]" />
                <h3 className="mt-3 font-heading text-sm font-bold text-white">
                  Identity verification
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#B8C7C3]">
                  Experts undergo identity checks and certification screening before
                  listing.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#17302C] p-5">
                <FileCheck2 className="h-5 w-5 text-[#B8D8CE]" />
                <h3 className="mt-3 font-heading text-sm font-bold text-white">
                  Written authorisation
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#B8C7C3]">
                  Work requires agreed permission, asset ownership confirmation, and scope.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#17302C] p-5">
                <CreditCard className="h-5 w-5 text-[#B8D8CE]" />
                <h3 className="mt-3 font-heading text-sm font-bold text-white">
                  Secure payments
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#B8C7C3]">
                  Proposals and milestones follow the platform&apos;s agreed engagement
                  process.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#17302C] p-5">
                <Star className="h-5 w-5 text-[#55E6B0]" />
                <h3 className="mt-3 font-heading text-sm font-bold text-white">
                  Client reviews
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#B8C7C3]">
                  Customers rate completed engagements to uphold transparent quality.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/about#verification"
                className="primary-button inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
              >
                <span>Learn more</span>
                <ArrowRight className="btn-arrow h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-80 overflow-hidden rounded-2xl border border-white/10 bg-[#17302C] shadow-2xl sm:h-[430px]">
              <Image
                src={db.platformSettings.heroImageUrl}
                alt="Cybersecurity operations center"
                fill
                unoptimized
                className="object-cover"
              />
              <div
                className="absolute inset-0 bg-[#17302C]/65 mix-blend-color"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0B1918]/90 via-[#0B1918]/30 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-white/10 bg-[#0B1918]/90 p-4 backdrop-blur-md">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#55E6B0]">
                  Zero-Credential Policy
                </p>
                <p className="mt-1 text-sm text-[#E2ECE9]">
                  ResurgeHacker never asks for passwords, private keys, or seed phrases in
                  quote requests.
                </p>
              </div>
            </div>
          </div>
        </RevealSection>
      </section>

      {/* SECTION 4: Top-rated security experts */}
      <section className="bg-[#F5F4EE] py-16 sm:py-20">
        <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="section-eyebrow text-[#16835C]">
                Verified Directory
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0B1918]">
                Top-rated security experts
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#52635F] sm:text-base">
                Compare credentials, review client ratings, and request a free scoped
                quote.
              </p>
            </div>
            <Link
              href="/experts"
              className="group inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3DF] bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1918] transition-colors hover:border-[#17302C]/40 hover:text-[#16835C]"
            >
              <span>Browse All Experts</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {topExperts.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#DCE3DF] bg-white p-10 text-center">
              <p className="font-heading text-base font-bold text-[#0B1918]">
                No verified cybersecurity experts listed yet
              </p>
              <p className="mt-1 text-sm text-[#52635F]">
                Experts registered and approved by an administrator appear here in real time.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {topExperts.map((expert) => (
                <ExpertCard key={expert.id} expert={expert} />
              ))}
            </div>
          )}
        </RevealSection>
      </section>

      {/* SECTION 5: Protected in three steps */}
      <section className="border-y border-[#DCE3DF] bg-white py-16 sm:py-20">
        <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="section-eyebrow text-[#16835C]">How It Works</span>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0B1918]">
              Protected in three steps
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-[#52635F] sm:text-base">
              A straightforward, authorised workflow from initial quote to verified
              deliverables.
            </p>
          </div>

          <div className="relative mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Find an expert",
                body: "Search for the cybersecurity service you need and compare verified specialists by rating, skills, and experience.",
              },
              {
                step: "02",
                title: "Agree on the scope",
                body: "Confirm the target systems, written permissions, deliverables, timeline, and fee terms before work starts.",
              },
              {
                step: "03",
                title: "Get your report",
                body: "Receive the completed security findings, forensic dossier, or remediation deliverables outlined in your agreement.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-[#DCE3DF] bg-[#F5F4EE] p-7"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#17302C] font-heading text-sm font-bold text-[#55E6B0]">
                  {item.step}
                </span>
                <h3 className="mt-5 font-heading text-lg font-bold text-[#0B1918]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52635F]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </RevealSection>
      </section>

      {/* SECTION 6: Dynamic Statistics Strip */}
      <section className="bg-[#17302C] py-12 text-white">
        <RevealSection className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 text-center sm:px-6 md:grid-cols-4 lg:px-8">
          <div>
            <p className="font-heading text-3xl font-extrabold text-white sm:text-4xl">
              {stats.totalExperts}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#B8D8CE]">
              Verified Expert Network
            </p>
          </div>
          <div>
            <p className="font-heading text-3xl font-extrabold text-white sm:text-4xl">
              {stats.verifiedPercentage}%
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#B8D8CE]">
              Identity Verified
            </p>
          </div>
          <div>
            <p className="font-heading text-3xl font-extrabold text-white sm:text-4xl">
              {formattedRating}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#B8D8CE]">
              Average Rating ({stats.totalReviews} reviews)
            </p>
          </div>
          <div>
            <p className="font-heading text-3xl font-extrabold text-[#55E6B0] sm:text-4xl">
              {stats.responseGoal}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#B8D8CE]">
              Response Goal
            </p>
          </div>
        </RevealSection>
      </section>

      {/* SECTION 7: Customer testimonials */}
      <section className="bg-white py-16 sm:py-20">
        <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="section-eyebrow text-[#16835C]">What clients say</span>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0B1918]">
              &ldquo;Professional security support from start to finish.&rdquo;
            </h2>
          </div>

          {approvedReviews.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#DCE3DF] bg-[#F5F4EE] p-8 text-center text-sm text-[#52635F]">
              Verified client testimonials will appear here once engagement reviews are approved.
            </div>
          ) : (
            <div className="mt-10 grid gap-6 lg:grid-cols-12">
              {leadReview && (
                <div className="flex flex-col justify-between rounded-2xl bg-[#17302C] p-8 text-white shadow-md lg:col-span-5">
                  <div>
                    <Quote className="h-8 w-8 text-[#55E6B0]" />
                    <p className="mt-5 text-lg leading-relaxed text-[#F5F4EE]">
                      &ldquo;{leadReview.review}&rdquo;
                    </p>
                  </div>
                  <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                    <div>
                      <p className="font-heading text-sm font-bold text-white">
                        {leadReview.customerName}
                      </p>
                      <p className="text-xs text-[#B8C7C3]">
                        {leadReview.serviceCategory}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: leadReview.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-1">
                {supportingReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#DCE3DF] bg-[#F5F4EE] p-6"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full border border-[#DCE3DF] bg-white px-3 py-1 text-xs font-semibold text-[#17302C]">
                        {rev.serviceCategory}
                      </span>
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#0B1918]">
                      &ldquo;{rev.review}&rdquo;
                    </p>
                    <p className="mt-3 text-xs font-semibold text-[#52635F]">
                      {rev.customerName}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </RevealSection>
      </section>

      {/* SECTION 8: FAQ */}
      <section className="bg-[#F5F4EE] py-16 sm:py-20">
        <RevealSection className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="section-eyebrow text-[#16835C]">Support &amp; Policy</span>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0B1918]">
              Questions, answered
            </h2>
            <p className="mt-2 text-sm text-[#52635F] sm:text-base">
              Learn how authorisation, verification, and scoped security engagements work.
            </p>
          </div>

          <div className="mt-10">
            <FaqAccordion items={publishedFaqs} />
          </div>
        </RevealSection>
      </section>

      {/* SECTION 9: Final CTA */}
      <FinalCtaBanner />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B1918] p-12 text-center text-[#B8C7C3]">
          Loading ResurgeHacker marketplace...
        </div>
      }
    >
      <DynamicHomepageContent />
    </Suspense>
  );
}
