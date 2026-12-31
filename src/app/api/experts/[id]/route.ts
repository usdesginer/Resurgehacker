import { NextRequest, NextResponse } from "next/server";
import { deleteExpert, updateExpertStatus } from "@/lib/data/store";
import { requireAdmin } from "@/lib/supabase/auth";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const patch: { verified?: boolean; featured?: boolean } = {};

    if (typeof body.verified === "boolean") patch.verified = body.verified;
    if (typeof body.featured === "boolean") patch.featured = body.featured;

    const updated = await updateExpertStatus(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Expert not found." }, { status: 404 });
    }
    return NextResponse.json({ expert: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update expert." },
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
    const deleted = await deleteExpert(id);
    if (!deleted) {
      return NextResponse.json({ error: "Expert not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete expert." },
      { status: 500 }
    );
  }
}
