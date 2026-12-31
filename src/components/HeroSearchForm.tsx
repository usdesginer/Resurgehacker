"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

const QUICK_SEARCHES = [
  "Network security",
  "Web security",
  "Crypto recovery",
];

export function HeroSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/experts?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/experts");
    }
  }

  return (
    <div className="hero-search mt-8 w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-[#17302C]/90 p-2 shadow-xl sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#52635F]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services or experts"
            aria-label="Search services or experts"
            className="w-full rounded-xl bg-white py-3.5 pl-11 pr-4 text-sm text-[#0B1918] placeholder:text-[#52635F] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="primary-button inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold cursor-pointer"
        >
          <span>Find an expert</span>
          <ArrowRight className="btn-arrow h-4 w-4" />
        </button>
      </form>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9FB2AD]">
        <span>Popular:</span>
        {QUICK_SEARCHES.map((term, index) => (
          <span key={term} className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => router.push(`/experts?q=${encodeURIComponent(term)}`)}
              className="text-[#D6E3DF] underline-offset-4 transition-colors hover:text-[#55E6B0] hover:underline cursor-pointer"
            >
              {term}
            </button>
            {index < QUICK_SEARCHES.length - 1 && (
              <span aria-hidden="true" className="text-[#52635F]">
                ·
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
