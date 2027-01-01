import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Category } from "@/lib/types";
import { CategoryIllustration } from "@/components/CategoryIllustration";

export function CategoryCard({
  category,
  hrefMode = "directory",
  compact = false,
}: {
  category: Category;
  hrefMode?: "directory" | "category-page";
  compact?: boolean;
}) {
  const href =
    hrefMode === "category-page"
      ? `/categories/${category.slug}`
      : `/experts?category=${encodeURIComponent(category.slug)}`;

  return (
    <Link
      href={href}
      className={`service-card group flex flex-col justify-between rounded-2xl border border-[#DCE3DF] bg-white ${
        compact ? "p-4" : "p-5"
      }`}
    >
      <div>
        <div className="relative">
          <CategoryIllustration
            iconName={category.iconName}
            slug={category.slug}
            image={category.image}
            alt={category.name}
            variant="card"
            compact={compact}
          />
          {typeof category.expertCount === "number" && (
            <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-[#0B1918]/85 px-2.5 py-1 text-[11px] font-semibold text-[#F5F4EE] backdrop-blur-sm">
              {category.expertCount} {category.expertCount === 1 ? "expert" : "experts"}
            </span>
          )}
        </div>

        <h3 className="mt-4 font-heading text-base font-bold text-[#0B1918]">
          {category.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#52635F]">
          {category.description}
        </p>
      </div>

      <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1918] transition-colors group-hover:text-[#16835C]">
        <span>View experts</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-[180ms] group-hover:translate-x-1" />
      </div>
    </Link>
  );
}
