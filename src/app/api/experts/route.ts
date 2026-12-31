import { NextRequest, NextResponse } from "next/server";
import { createExpert, getExperts } from "@/lib/data/store";
import { getCurrentAdminSession, requireAdmin } from "@/lib/supabase/auth";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const query = sp.get("q") || undefined;
  const category = sp.get("category") || undefined;
  const sort = (sp.get("sort") || "top-rated") as
    | "top-rated"
    | "most-reviewed"
    | "newest";
  const wantUnverified = sp.get("includeUnverified") === "true";

  const includeUnverified = wantUnverified
    ? Boolean(await getCurrentAdminSession())
    : false;

  const experts = await getExperts({
    query,
    category,
    sort,
    includeUnverified,
  });

  return NextResponse.json({ experts });
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim();
    const jobTitle = String(body.jobTitle || "").trim();
    const shortDescription = String(body.shortDescription || "").trim();
    const biography = String(body.biography || "").trim();

    if (!fullName || !email || !jobTitle || !shortDescription) {
      return NextResponse.json(
        {
          error:
            "Full name, email, job title, and short description are required.",
        },
        { status: 400 }
      );
    }

    const skills = Array.isArray(body.skills)
      ? body.skills.map((s: unknown) => String(s).trim()).filter(Boolean)
      : String(body.skills || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const certifications = Array.isArray(body.certifications)
      ? body.certifications.map((c: unknown) => String(c).trim()).filter(Boolean)
      : String(body.certifications || "")
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean);

    const categorySlugs = Array.isArray(body.categorySlugs)
      ? body.categorySlugs.map((c: unknown) => String(c).trim()).filter(Boolean)
      : [];

    const expert = await createExpert({
      fullName,
      email,
      jobTitle,
      shortDescription,
      biography: biography || shortDescription,
      skills,
      certifications,
      experienceYears: Number(body.experienceYears) || 5,
      experienceSummary: String(body.experienceSummary || "").trim(),
      location: String(body.location || "Remote / Global").trim(),
      responseTime: String(body.responseTime || "< 24h").trim(),
      categorySlugs,
      verified: Boolean(body.verified),
      featured: Boolean(body.featured),
      profileImage: body.profileImage ? String(body.profileImage) : null,
    });

    return NextResponse.json({ expert }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to register expert.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
