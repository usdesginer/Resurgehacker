import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Award,
  Briefcase,
  ChevronRight,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { getExpertBySlug } from "@/lib/data/store";
import { getCurrentAdminSession } from "@/lib/supabase/auth";
import { ExpertAvatar } from "@/components/ExpertAvatar";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import {
  ExpertQuoteButton,
  ExpertReviewForm,
} from "@/components/ExpertProfileActions";
import { FinalCtaBanner } from "@/components/FinalCtaBanner";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: slug
      .split("-")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" "),
  };
}

async function ExpertProfileLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getExpertBySlug(slug);
  if (!result) notFound();

  const { expert, reviews, categories } = result;
  if (!expert.verified) {
    const admin = await getCurrentAdminSession();
    if (!admin) notFound();
  }
  const primaryService = categories[0]?.name || "Web & Database Security";

  return (
    <>
      {/* Dark Header */}
      <section className="bg-[#0B1918] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-medium text-[#B8C7C3]"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#52635F]" />
            <Link href="/experts" className="hover:text-white">
              Find Experts
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#52635F]" />
            <span className="text-white">{expert.fullName}</span>
          </nav>

          <div className="mt-6 flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#17302C] p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <ExpertAvatar
                name={expert.fullName}
                image={expert.profileImage}
                size="lg"
              />
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
                    {expert.fullName}
                  </h1>
                  {expert.verified && (
                    <VerifiedBadge label="Verified expert" size="md" variant="dark" />
                  )}
                </div>
                <p className="mt-1 text-base font-medium text-[#B8D8CE]">
                  {expert.jobTitle}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#D6E3DF]">
                  <a
                    href="#reviews"
                    className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#55E6B0]"
                  >
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span>{expert.rating > 0 ? expert.rating.toFixed(1) : "New"}</span>
                    <span className="font-normal text-[#B8C7C3]">
                      ({expert.reviewCount} reviews)
                    </span>
                  </a>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#55E6B0]" />
                    {expert.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#B8D8CE]" />
                    Response time: {expert.responseTime}
                  </span>
                </div>
              </div>
            </div>

            <div className="shrink-0">
              <ExpertQuoteButton
                expertId={expert.id}
                expertName={expert.fullName}
                defaultService={primaryService}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="bg-[#F5F4EE] py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left 8 Columns */}
          <div className="space-y-8 lg:col-span-8">
            {/* About */}
            <div className="rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-heading text-xl font-bold text-[#0B1918]">
                About {expert.fullName}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#52635F] sm:text-base">
                {expert.biography}
              </p>

              <div className="mt-6 grid gap-4 rounded-xl border border-[#DCE3DF] bg-[#F5F4EE] p-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-[#17302C]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#52635F]">
                      Work Experience
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#0B1918]">
                      {expert.experienceYears}+ years in cybersecurity
                    </p>
                    <p className="mt-0.5 text-xs text-[#52635F]">
                      {expert.experienceSummary}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#16835C]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#52635F]">
                      Authorisation Standard
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#0B1918]">
                      Identity &amp; Scope Verified
                    </p>
                    <p className="mt-0.5 text-xs text-[#52635F]">
                      Operates strictly under signed owner permission and written rules of
                      engagement.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Services Offered */}
            <div className="rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-heading text-xl font-bold text-[#0B1918]">
                Cybersecurity services offered
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="rounded-xl border border-[#DCE3DF] bg-[#F5F4EE] p-4 transition-colors hover:border-[#17302C]/50"
                  >
                    <h3 className="font-heading text-sm font-bold text-[#0B1918]">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#52635F]">
                      {cat.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Customer Reviews */}
            <div
              id="reviews"
              className="rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-xl font-bold text-[#0B1918]">
                    Customer reviews
                  </h2>
                  <p className="mt-1 text-xs text-[#52635F]">
                    Verified client feedback from completed authorised engagements.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE3DF] bg-[#F5F4EE] px-3.5 py-1.5 text-sm font-bold text-[#0B1918]">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  <span>{expert.rating > 0 ? expert.rating.toFixed(1) : "New"}</span>
                  <span className="font-normal text-[#52635F]">
                    ({expert.reviewCount} total)
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {reviews.length === 0 ? (
                  <p className="rounded-xl border border-[#DCE3DF] bg-[#F5F4EE] p-5 text-sm text-[#52635F]">
                    No written reviews published yet for this specialist.
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-[#DCE3DF] bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0B1918]">
                          {rev.customerName}
                        </span>
                        <div className="flex items-center gap-1 text-amber-500">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-amber-500" />
                          ))}
                        </div>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[#16835C]">
                        {rev.serviceCategory}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#52635F]">
                        &ldquo;{rev.review}&rdquo;
                      </p>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-6">
                <ExpertReviewForm
                  expertId={expert.id}
                  defaultService={primaryService}
                />
              </div>
            </div>
          </div>

          {/* Right 4 Columns: Skills, Certs, Direct CTA */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm">
              <h3 className="font-heading text-base font-bold text-[#0B1918]">
                Skills &amp; specialisations
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {expert.skills.map((skill) => (
                  <Link
                    key={skill}
                    href={`/experts?q=${encodeURIComponent(skill)}`}
                    className="rounded-lg border border-[#DCE3DF] bg-[#F5F4EE] px-3 py-1.5 text-xs font-medium text-[#0B1918] transition-colors hover:border-[#17302C]/50 hover:text-[#16835C]"
                  >
                    {skill}
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm">
              <h3 className="font-heading text-base font-bold text-[#0B1918]">
                Relevant certifications
              </h3>
              <ul className="mt-4 space-y-2.5">
                {expert.certifications.map((cert) => (
                  <li
                    key={cert}
                    className="flex items-center gap-2.5 rounded-lg border border-[#DCE3DF] bg-[#F5F4EE] px-3.5 py-2.5 text-sm font-medium text-[#0B1918]"
                  >
                    <Award className="h-4 w-4 shrink-0 text-[#16835C]" />
                    <span>{cert}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#17302C] p-6 text-white shadow-sm">
              <h3 className="font-heading text-lg font-bold">
                Work with {expert.fullName.split(" ")[0]}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#B8C7C3]">
                Share your target scope and timeline to receive a transparent proposal.
                No passwords or private keys required.
              </p>
              <div className="mt-5">
                <ExpertQuoteButton
                  expertId={expert.id}
                  expertName={expert.fullName}
                  defaultService={primaryService}
                  fullWidth
                />
              </div>
            </div>
          </aside>
        </div>
      </section>

      <FinalCtaBanner />
    </>
  );
}

export default function ExpertProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="bg-[#F5F4EE] py-24 text-center text-sm text-[#52635F]">
          Loading expert profile...
        </div>
      }
    >
      <ExpertProfileLoader params={params} />
    </Suspense>
  );
}
