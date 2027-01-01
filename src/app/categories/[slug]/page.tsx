import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { getCategoriesWithCounts, getExperts } from "@/lib/data/store";
import { CategoryIllustration } from "@/components/CategoryIllustration";
import { ExpertCard } from "@/components/ExpertCard";
import { CategoryCard } from "@/components/CategoryCard";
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

async function CategoryDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, experts] = await Promise.all([
    getCategoriesWithCounts(),
    getExperts({ category: slug, sort: "top-rated" }),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const otherCategories = categories.filter((c) => c.slug !== slug);

  return (
    <>
      <section className="bg-[#0B1918] py-14 text-white">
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
            <span className="text-white">{category.name}</span>
          </nav>

          <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="section-eyebrow inline-flex items-center gap-1.5 text-[#55E6B0]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Authorised Discipline
              </span>
              <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {category.name}
              </h1>
              <p className="mt-3 text-base text-[#B8C7C3]">
                {category.description}
              </p>
              <div className="mt-5 rounded-xl border border-white/10 bg-[#17302C] p-4 text-xs leading-relaxed text-[#D6E3DF]">
                <strong className="text-white">Authorised scope:</strong>{" "}
                {category.scopeNotes}
              </div>
            </div>
            <div className="lg:col-span-4">
              <CategoryIllustration
                iconName={category.iconName}
                slug={category.slug}
                image={category.image}
                alt={category.name}
                variant="panel"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F5F4EE] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-heading text-2xl font-bold text-[#0B1918]">
              {experts.length} verified{" "}
              {experts.length === 1 ? "specialist" : "specialists"} in{" "}
              {category.name}
            </h2>
            <Link
              href={`/get-a-quote?service=${encodeURIComponent(category.name)}`}
              className="primary-button rounded-lg px-4 py-2 text-xs font-semibold"
            >
              Request {category.name} Quote
            </Link>
          </div>

          {experts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#DCE3DF] bg-white p-10 text-center text-sm text-[#52635F]">
              No verified specialists assigned to {category.name} yet. Submit a
              quote request above and our security team will route your scope.
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {experts.map((expert) => (
                <ExpertCard key={expert.id} expert={expert} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-[#DCE3DF] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-xl font-bold text-[#0B1918]">
            Other cybersecurity services
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {otherCategories.slice(0, 3).map((cat) => (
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

      <FinalCtaBanner />
    </>
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="bg-[#F5F4EE] py-24 text-center text-sm text-[#52635F]">
          Loading service category...
        </div>
      }
    >
      <CategoryDetailLoader params={params} />
    </Suspense>
  );
}
