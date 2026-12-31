import { NextRequest, NextResponse } from "next/server";
import { createCategory, getCategoriesWithCounts } from "@/lib/data/store";
import { requireAdmin } from "@/lib/supabase/auth";

export async function GET() {
  const categories = await getCategoriesWithCounts();
  return NextResponse.json({ categories });
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const scopeNotes = String(body.scopeNotes || "").trim();

    if (!name || !description) {
      return NextResponse.json(
        { error: "Category name and description are required." },
        { status: 400 }
      );
    }

    const category = await createCategory({
      name,
      description,
      scopeNotes: scopeNotes || description,
      iconName: body.iconName || "shield",
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create category." },
      { status: 500 }
    );
  }
}
