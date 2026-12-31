import { NextRequest, NextResponse } from "next/server";
import { deleteReview, moderateReview } from "@/lib/data/store";
import { requireAdmin } from "@/lib/supabase/auth";
import type { ModerationStatus } from "@/lib/types";

const ALLOWED: ModerationStatus[] = ["pending", "approved", "rejected"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const moderationStatus = String(body.moderationStatus || "") as ModerationStatus;

    if (!ALLOWED.includes(moderationStatus)) {
      return NextResponse.json({ error: "Invalid moderation status." }, { status: 400 });
    }

    const updated = await moderateReview(id, moderationStatus);
    if (!updated) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    return NextResponse.json({ review: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to moderate review." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const deleted = await deleteReview(id);
    if (!deleted) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete review." },
      { status: 500 }
    );
  }
}
