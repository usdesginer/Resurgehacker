"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { QuoteRequestForm } from "@/components/QuoteRequestForm";

interface QuoteModalTarget {
  expertId?: string | null;
  expertName?: string | null;
  defaultService?: string;
}

interface QuoteContextValue {
  openQuoteModal: (target?: QuoteModalTarget) => void;
  closeQuoteModal: () => void;
}

const QuoteContext = createContext<QuoteContextValue | null>(null);

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<QuoteModalTarget>({});

  const openQuoteModal = (nextTarget?: QuoteModalTarget) => {
    setTarget(nextTarget || {});
    setOpen(true);
  };

  const closeQuoteModal = () => {
    setOpen(false);
  };

  return (
    <QuoteContext.Provider value={{ openQuoteModal, closeQuoteModal }}>
      {children}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1918]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Security Assessment Scoping"
        >
          <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={closeQuoteModal}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[#52635F] transition-colors hover:bg-[#F5F4EE] hover:text-[#0B1918] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-4">
              <p className="section-eyebrow text-[#16835C]">
                ResurgeHacker Scoping Workflow
              </p>
            </div>

            <QuoteRequestForm
              key={target.expertId || target.defaultService || "general"}
              expertId={target.expertId}
              expertName={target.expertName}
              defaultService={target.defaultService}
              onClose={closeQuoteModal}
            />
          </div>
        </div>
      )}
    </QuoteContext.Provider>
  );
}

export function useQuoteModal(): QuoteContextValue {
  const ctx = useContext(QuoteContext);
  if (!ctx) {
    throw new Error("useQuoteModal must be used inside QuoteProvider");
  }
  return ctx;
}
