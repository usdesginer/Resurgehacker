import { NextRequest, NextResponse } from "next/server";
import { createReview, getMarketplaceData } from "@/lib/data/store";
import { getCurrentAdminSession, requireAdmin } from "@/lib/supabase/auth";
import type { ModerationStatus } from "@/lib/types";

const ALLOWED_STATUSES: ModerationStatus[] = ["pending", "approved", "rejected"];

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const db = await getMarketplaceData();
  return NextResponse.json({ reviews: db.reviews });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const expertId = String(body.expertId || "").trim();
    const customerName = String(body.customerName || "").trim();
    const serviceCategory = String(body.serviceCategory || "").trim();
    const rating = Number(body.rating);
    const review = String(body.review || "").trim();

    if (!expertId || !customerName || !review || !rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Expert, client name, rating (1-5), and testimony text are required." },
        { status: 400 }
      );
    }

    let moderationStatus: ModerationStatus = "pending";
    const requestedStatus = String(body.moderationStatus || "") as ModerationStatus;
    if (ALLOWED_STATUSES.includes(requestedStatus) && requestedStatus !== "pending") {
      const adminSession = await getCurrentAdminSession();
      if (adminSession) {
        moderationStatus = requestedStatus;
      }
    }

    const created = await createReview({
      expertId,
      customerName,
      serviceCategory: serviceCategory || "Cybersecurity Engagement",
      rating,
      review,
      moderationStatus,
    });

    return NextResponse.json({ review: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit review." },
      { status: 500 }
    );
  }
}
