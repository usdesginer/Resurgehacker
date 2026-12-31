import { NextRequest, NextResponse } from "next/server";
import { createQuoteRequest, getMarketplaceData } from "@/lib/data/store";
import { requireAdmin } from "@/lib/supabase/auth";

const SENSITIVE_SECRET_PATTERN =
  /(seed\s*phrase|mnemonic|private\s*key|recovery\s*phrase|12\s*words|24\s*words|password\s*is)/i;

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const db = await getMarketplaceData({ includePrivateAdminData: true });
  return NextResponse.json({ quoteRequests: db.quoteRequests });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    const customerEmail = String(body.customerEmail || "").trim();
    const serviceCategory = String(body.serviceCategory || "").trim();
    const description = String(body.description || "").trim();
    const budgetRange = String(body.budgetRange || "Not sure yet").trim();
    const expertId = body.expertId ? String(body.expertId).trim() : null;
    const authorizationConfirmed = Boolean(body.authorizationConfirmed);

    if (!customerName || !customerEmail || !serviceCategory || !description) {
      return NextResponse.json(
        {
          error:
            "Please complete your name, email, service required, and project description.",
        },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!authorizationConfirmed) {
      return NextResponse.json(
        {
          error:
            "Please confirm that you are the system/asset owner or have written authorisation for this assessment.",
        },
        { status: 400 }
      );
    }

    if (SENSITIVE_SECRET_PATTERN.test(description)) {
      return NextResponse.json(
        {
          error:
            "For your security, do not include passwords, private keys, or seed phrases in quote requests.",
        },
        { status: 400 }
      );
    }

    const quote = await createQuoteRequest({
      customerName,
      customerEmail,
      expertId,
      serviceCategory,
      description,
      budgetRange,
      authorizationConfirmed,
    });

    return NextResponse.json({ quote }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to submit quote request.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
