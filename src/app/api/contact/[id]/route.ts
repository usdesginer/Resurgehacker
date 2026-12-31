import { NextRequest, NextResponse } from "next/server";
import { updateContactStatus } from "@/lib/data/store";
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
    const status = body.status === "resolved" ? "resolved" : "new";
    const updated = await updateContactStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: "Message not found." }, { status: 404 });
    }
    return NextResponse.json({ contactMessage: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to update contact message." },
      { status: 500 }
    );
  }
}
