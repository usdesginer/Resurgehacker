"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { X, ShieldCheck } from "lucide-react";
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
          aria-labelledby="quote-modal-title"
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

            <div className="mb-5">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#C5E4D6] bg-[#EDF7F2] px-3 py-1 text-xs font-semibold text-[#166E4E]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#16835C]" />
                Authorised Security Assessment
              </div>
              <h2
                id="quote-modal-title"
                className="font-heading text-2xl font-bold text-[#0B1918]"
              >
                Request a free quote
              </h2>
              <p className="mt-1 text-sm text-[#52635F]">
                Tell us what security assistance you need. You’ll receive a scoped,
                no-obligation proposal.
              </p>
            </div>

            <QuoteRequestForm
              key={target.expertId || "general"}
              expertId={target.expertId}
              expertName={target.expertName}
              defaultService={target.defaultService}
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
