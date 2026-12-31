"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { useQuoteModal } from "@/components/QuoteContext";

export function ExpertQuoteButton({
  expertId,
  expertName,
  defaultService,
  fullWidth = false,
}: {
  expertId: string;
  expertName: string;
  defaultService?: string;
  fullWidth?: boolean;
}) {
  const { openQuoteModal } = useQuoteModal();

  return (
    <button
      type="button"
      onClick={() =>
        openQuoteModal({
          expertId,
          expertName,
          defaultService,
        })
      }
      className={`primary-button ${
        fullWidth ? "w-full" : ""
      } inline-flex items-center justify-center rounded-lg px-6 py-3 text-sm font-semibold shadow-sm cursor-pointer`}
    >
      Free Quote
    </button>
  );
}

export function ExpertReviewForm({
  expertId,
  defaultService,
}: {
  expertId: string;
  defaultService: string;
}) {
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertId,
          customerName,
          serviceCategory: defaultService,
          rating,
          review,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit review.");
        return;
      }
      setSubmitted(true);
      setCustomerName("");
      setReview("");
    } catch {
      setError("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-[#C5E4D6] bg-[#EDF7F2] p-5 text-sm text-[#0B1918]">
        <div className="flex items-center gap-2 font-semibold text-[#166E4E]">
          <CheckCircle2 className="h-4 w-4 text-[#16835C]" />
          Review submitted for moderation
        </div>
        <p className="mt-1 text-xs text-[#52635F]">
          Your review is queued for verification in the Admin Dashboard before appearing
          publicly.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3.5 rounded-2xl border border-[#DCE3DF] bg-[#F5F4EE] p-5"
    >
      <h4 className="font-heading text-sm font-bold text-[#0B1918]">
        Leave feedback for a completed engagement
      </h4>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          required
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Your name & role (e.g. Alex M., CTO)"
          className="rounded-lg border border-[#DCE3DF] bg-white px-3 py-2 text-sm text-[#0B1918] placeholder:text-[#52635F]/70 focus:border-[#16835C] focus:outline-none"
        />
        <div className="flex items-center gap-2 rounded-lg border border-[#DCE3DF] bg-white px-3 py-2">
          <span className="text-xs font-medium text-[#52635F]">Rating:</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} stars`}
                className="cursor-pointer"
              >
                <Star
                  className={`h-4 w-4 ${
                    star <= rating
                      ? "fill-amber-500 text-amber-500"
                      : "text-[#DCE3DF]"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <textarea
        rows={3}
        required
        value={review}
        onChange={(e) => setReview(e.target.value)}
        placeholder="Share your experience with scope communication, deliverables, and professionalism..."
        className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3 py-2 text-sm text-[#0B1918] placeholder:text-[#52635F]/70 focus:border-[#16835C] focus:outline-none"
      />

      {error && <p className="text-xs text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-[#0B1918] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#17302C] disabled:opacity-60 cursor-pointer"
      >
        {submitting ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}
