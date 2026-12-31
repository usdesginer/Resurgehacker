import { NextRequest, NextResponse } from "next/server";
import { savePlatformImageUpload } from "@/lib/data/store";
import { requireAdmin } from "@/lib/supabase/auth";
import type { PlatformImageSlot } from "@/lib/types";

const ALLOWED_SLOTS: PlatformImageSlot[] = [
  "logoUrl",
  "heroImageUrl",
  "trustImageUrl",
  "directoryBannerUrl",
];

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const slot = String(formData.get("slot") || "") as PlatformImageSlot;

    if (!ALLOWED_SLOTS.includes(slot)) {
      return NextResponse.json(
        { error: "Invalid platform image slot." },
        { status: 400 }
      );
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please choose an image file to upload." },
        { status: 400 }
      );
    }

    const result = await savePlatformImageUpload(file, slot);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to upload platform image.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
