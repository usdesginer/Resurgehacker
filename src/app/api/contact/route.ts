import { NextRequest, NextResponse } from "next/server";
import { createContactMessage, getMarketplaceData } from "@/lib/data/store";
import { requireAdmin } from "@/lib/supabase/auth";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const db = await getMarketplaceData({ includePrivateAdminData: true });
  return NextResponse.json({ contactMessages: db.contactMessages });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim();
    const company = String(body.company || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!fullName || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Name, email, subject, and message are required." },
        { status: 400 }
      );
    }

    const created = await createContactMessage({
      fullName,
      email,
      company,
      subject,
      message,
    });

    return NextResponse.json({ contactMessage: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to send contact message." },
      { status: 500 }
    );
  }
}
