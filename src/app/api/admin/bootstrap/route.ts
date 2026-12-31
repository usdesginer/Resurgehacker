import { NextRequest, NextResponse } from "next/server";
import { hasAnyAdminAccount } from "@/lib/supabase/auth";
import { getSupabaseServiceClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const alreadyHasAdmin = await hasAnyAdminAccount();
    if (alreadyHasAdmin) {
      return NextResponse.json(
        {
          error:
            "An administrator account already exists. Please sign in with your Supabase credentials.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const fullName = String(body.fullName || "Platform Admin").trim();
    const accessCode = String(body.accessCode || "").trim();

    const expectedCode = process.env.ADMIN_ACCESS_CODE;
    if (!expectedCode || accessCode !== expectedCode) {
      return NextResponse.json(
        { error: "Invalid admin setup access code." },
        { status: 403 }
      );
    }

    if (!email || password.length < 8) {
      return NextResponse.json(
        { error: "Valid email and password (minimum 8 characters) are required." },
        { status: 400 }
      );
    }

    const service = getSupabaseServiceClient();

    // Create or find Auth user
    const { data: createdAuth, error: authErr } =
      await service.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });

    let userId = createdAuth?.user?.id;
    if (authErr) {
      // If user already exists in auth.users, look them up and promote only during initial bootstrap
      const { data: list } = await service.auth.admin.listUsers();
      const existing = list?.users?.find(
        (u) => u.email?.toLowerCase() === email
      );
      if (!existing) {
        return NextResponse.json({ error: authErr.message }, { status: 400 });
      }
      userId = existing.id;
    }

    if (!userId) {
      return NextResponse.json(
        { error: "Unable to create administrator user." },
        { status: 500 }
      );
    }

    const { error: upsertErr } = await service.from("users").upsert(
      {
        id: userId,
        email,
        full_name: fullName,
        role: "admin",
      },
      { onConflict: "id" }
    );

    if (upsertErr) {
      return NextResponse.json({ error: upsertErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, email }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to initialize administrator account." },
      { status: 500 }
    );
  }
}
