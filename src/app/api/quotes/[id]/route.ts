import { NextRequest, NextResponse } from "next/server";
import { updateQuoteStatus } from "@/lib/data/store";
import { requireAdmin } from "@/lib/supabase/auth";
import type { QuoteStatus } from "@/lib/types";

const ALLOWED_STATUSES: QuoteStatus[] = [
  "pending",
  "reviewed",
  "accepted",
  "declined",
];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const status = String(body.status || "") as QuoteStatus;

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid quote status." }, { status: 400 });
    }

    const quote = await updateQuoteStatus(id, status);
    if (!quote) {
      return NextResponse.json(
        { error: "Quote request not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ quote });
  } catch {
    return NextResponse.json(
      { error: "Unable to update quote request." },
      { status: 500 }
    );
  }
}
