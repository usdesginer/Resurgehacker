"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

const POPULAR_CATEGORIES = [
  { label: "Network security", slug: "network-security" },
  { label: "Web security", slug: "web-database-security" },
  { label: "Crypto recovery", slug: "crypto-recovery" },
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
    <div className="hero__search-reveal w-full max-w-[660px]">
      <form onSubmit={handleSubmit} className="hero__search">
        <div className="hero__search-field">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#52635F]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services or experts"
            aria-label="Search services or experts"
          />
        </div>
        <button type="submit">
          <span>Find an expert</span>
          <ArrowRight className="btn-arrow h-4 w-4" />
        </button>
      </form>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9FB2AD]">
        <span>Popular:</span>
        {POPULAR_CATEGORIES.map((item, index) => (
          <span key={item.slug} className="inline-flex items-center gap-2">
            <Link
              href={`/experts?category=${encodeURIComponent(item.slug)}`}
              className="text-[#D6E3DF] underline-offset-4 transition-colors hover:text-[#55E6B0] hover:underline"
            >
              {item.label}
            </Link>
            {index < POPULAR_CATEGORIES.length - 1 && (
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
