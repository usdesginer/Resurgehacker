import { io } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import {
  createSupabaseServerClient,
  getSupabaseServiceClient,
} from "@/lib/supabase/server";

export interface AdminSession {
  user: User;
  role: string;
  fullName: string;
}

export async function getCurrentAdminSession(): Promise<AdminSession | null> {
  await io();
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const service = getSupabaseServiceClient();
    const { data: profile } = await service
      .from("users")
      .select("role, full_name")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile || profile.role !== "admin") {
      return null;
    }

    return {
      user,
      role: profile.role,
      fullName: profile.full_name || user.email || "Admin",
    };
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function getAuthenticatedUser(): Promise<{
  user: User;
  role: string | null;
} | null> {
  await io();
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const service = getSupabaseServiceClient();
    const { data: profile } = await service
      .from("users")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    return { user, role: profile?.role ?? null };
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function requireAdmin(): Promise<
  | { session: AdminSession; errorResponse: null }
  | { session: null; errorResponse: NextResponse }
> {
  const auth = await getAuthenticatedUser();
  if (!auth) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }
  if (auth.role !== "admin") {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Administrator privileges required." },
        { status: 403 }
      ),
    };
  }

  return {
    session: {
      user: auth.user,
      role: "admin",
      fullName: auth.user.email || "Admin",
    },
    errorResponse: null,
  };
}

export async function hasAnyAdminAccount(): Promise<boolean> {
  await io();
  const service = getSupabaseServiceClient();
  const { count, error } = await service
    .from("users")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");

  if (error) return false;
  return (count ?? 0) > 0;
}
