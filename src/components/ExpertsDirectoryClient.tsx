"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import type { Category, Expert } from "@/lib/types";
import { ExpertCard } from "@/components/ExpertCard";

export function ExpertsDirectoryClient({
  initialExperts,
  categories,
  initialQuery,
  initialCategory,
  initialSort,
}: {
  initialExperts: Expert[];
  categories: Category[];
  initialQuery: string;
  initialCategory: string;
  initialSort: "top-rated" | "most-reviewed" | "newest";
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<"top-rated" | "most-reviewed" | "newest">(
    initialSort
  );

  function syncUrl(nextQuery: string, nextCat: string, nextSort: string) {
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextCat && nextCat !== "all") params.set("category", nextCat);
    if (nextSort && nextSort !== "top-rated") params.set("sort", nextSort);
    const qs = params.toString();
    router.replace(qs ? `/experts?${qs}` : "/experts", { scroll: false });
  }

  const filteredExperts = useMemo(() => {
    let list = initialExperts.slice();
    if (category && category !== "all") {
      list = list.filter((e) => e.categorySlugs.includes(category));
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (e) =>
          e.fullName.toLowerCase().includes(q) ||
          e.jobTitle.toLowerCase().includes(q) ||
          e.shortDescription.toLowerCase().includes(q) ||
          e.skills.some((s) => s.toLowerCase().includes(q)) ||
          e.categorySlugs.some((c) => c.toLowerCase().includes(q))
      );
    }

    list.sort((a, b) => {
      if (sort === "most-reviewed") return b.reviewCount - a.reviewCount;
      if (sort === "newest")
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return b.rating - a.rating || b.reviewCount - a.reviewCount;
    });

    return list;
  }, [initialExperts, category, query, sort]);

  return (
    <div>
      {/* Controls Bar */}
      <div className="rounded-2xl border border-[#DCE3DF] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DCE3DF] pb-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-heading text-lg font-bold text-[#0B1918]">
              {filteredExperts.length}{" "}
              {filteredExperts.length === 1 ? "expert" : "experts"} available
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C5E4D6] bg-[#EDF7F2] px-2.5 py-0.5 text-xs font-medium text-[#166E4E]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#16835C]" />
              Verified listings
            </span>
          </div>

          {(query || category !== "all" || sort !== "top-rated") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setSort("top-rated");
                syncUrl("", "all", "top-rated");
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#16835C] hover:text-[#0B1918] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52635F]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                const v = e.target.value;
                setQuery(v);
                syncUrl(v, category, sort);
              }}
              placeholder="Search experts or services..."
              aria-label="Search experts or services"
              className="w-full rounded-lg border border-[#DCE3DF] bg-[#F5F4EE] py-2.5 pl-10 pr-4 text-sm text-[#0B1918] placeholder:text-[#52635F] focus:border-[#16835C] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="filter-category" className="sr-only">
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => {
                const v = e.target.value;
                setCategory(v);
                syncUrl(query, v, sort);
              }}
              className="w-full rounded-lg border border-[#DCE3DF] bg-[#F5F4EE] px-3.5 py-2.5 text-sm font-medium text-[#0B1918] focus:border-[#16835C] focus:bg-white focus:outline-none"
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="relative md:col-span-3">
            <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52635F]" />
            <label htmlFor="sort-experts" className="sr-only">
              Sort by
            </label>
            <select
              id="sort-experts"
              value={sort}
              onChange={(e) => {
                const v = e.target.value as "top-rated" | "most-reviewed" | "newest";
                setSort(v);
                syncUrl(query, category, v);
              }}
              className="w-full rounded-lg border border-[#DCE3DF] bg-[#F5F4EE] py-2.5 pl-10 pr-4 text-sm font-medium text-[#0B1918] focus:border-[#16835C] focus:bg-white focus:outline-none"
            >
              <option value="top-rated">Sort: Top rated</option>
              <option value="most-reviewed">Sort: Most reviewed</option>
              <option value="newest">Sort: Newest</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3-Column Expert Cards Grid */}
      {filteredExperts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#DCE3DF] bg-white p-12 text-center">
          <p className="font-heading text-lg font-bold text-[#0B1918]">
            No experts matched your search
          </p>
          <p className="mt-2 text-sm text-[#52635F]">
            Try clearing a filter or broadening your service keyword.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setSort("top-rated");
              syncUrl("", "all", "top-rated");
            }}
            className="primary-button mt-5 rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            Show all experts
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredExperts.map((expert) => (
            <ExpertCard key={expert.id} expert={expert} />
          ))}
        </div>
      )}
    </div>
  );
}
