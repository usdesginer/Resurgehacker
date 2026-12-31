import { NextRequest, NextResponse } from "next/server";
import { createFaqItem, getMarketplaceData } from "@/lib/data/store";
import { requireAdmin } from "@/lib/supabase/auth";

export async function GET() {
  const db = await getMarketplaceData();
  return NextResponse.json({
    faqItems: db.faqItems.filter((f) => f.published),
  });
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const question = String(body.question || "").trim();
    const answer = String(body.answer || "").trim();
    if (!question || !answer) {
      return NextResponse.json(
        { error: "Question and answer are required." },
        { status: 400 }
      );
    }
    const faqItem = await createFaqItem({ question, answer });
    return NextResponse.json({ faqItem }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to add FAQ item." },
      { status: 500 }
    );
  }
}
