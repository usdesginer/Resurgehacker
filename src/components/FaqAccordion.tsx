"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/types";

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#DCE3DF] bg-white p-8 text-center text-sm text-[#52635F]">
        Frequently asked questions will appear here once published by an administrator.
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#DCE3DF] rounded-2xl border border-[#DCE3DF] bg-white shadow-sm">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="px-6 py-4 sm:px-8 sm:py-5">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
            >
              <span className="font-heading text-base font-semibold text-[#0B1918] sm:text-lg">
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 transition-transform duration-[220ms] ease-[cubic-bezier(.2,.7,.2,1)] ${
                  isOpen ? "rotate-180 text-[#0B1918]" : "text-[#52635F]"
                }`}
              />
            </button>
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-[220ms] ease-[cubic-bezier(.2,.7,.2,1)] ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
              aria-hidden={!isOpen}
            >
              <div className="overflow-hidden">
                <p className="pt-3 pr-8 text-sm leading-relaxed text-[#52635F] sm:text-base">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
