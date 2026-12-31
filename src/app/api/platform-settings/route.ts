import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_PLATFORM_SETTINGS } from "@/lib/constants";
import {
  getPlatformSettings,
  updatePlatformSettings,
} from "@/lib/data/store";
import { requireAdmin } from "@/lib/supabase/auth";

export async function GET() {
  const settings = await getPlatformSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const patch: {
      logoUrl?: string | null;
      heroImageUrl?: string;
      trustImageUrl?: string;
      directoryBannerUrl?: string;
    } = {};

    if ("logoUrl" in body) {
      patch.logoUrl = body.logoUrl ? String(body.logoUrl).trim() : null;
    }
    if ("heroImageUrl" in body) {
      patch.heroImageUrl =
        String(body.heroImageUrl || "").trim() ||
        DEFAULT_PLATFORM_SETTINGS.heroImageUrl;
    }
    if ("trustImageUrl" in body) {
      patch.trustImageUrl =
        String(body.trustImageUrl || "").trim() ||
        DEFAULT_PLATFORM_SETTINGS.trustImageUrl;
    }
    if ("directoryBannerUrl" in body) {
      patch.directoryBannerUrl =
        String(body.directoryBannerUrl || "").trim() ||
        DEFAULT_PLATFORM_SETTINGS.directoryBannerUrl;
    }

    const settings = await updatePlatformSettings(patch);
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json(
      { error: "Unable to update platform settings." },
      { status: 500 }
    );
  }
}
