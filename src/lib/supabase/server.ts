import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import { cookies } from "next/headers";
import WebSocket from "ws";

function getServerRealtimeOptions() {
  if (typeof globalThis.WebSocket === "undefined") {
    return {
      realtime: {
        transport: WebSocket as unknown as typeof globalThis.WebSocket,
      },
    };
  }
  return {};
}

export async function createSupabaseServerClient(): Promise<SupabaseClient> {
  await io();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Supabase URL and anon key must be configured.");
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    ...getServerRealtimeOptions(),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where setting cookies is ignored.
        }
      },
    },
  });
}

export function getSupabaseServiceClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured."
    );
  }

  return createClient(url, serviceKey, {
    ...getServerRealtimeOptions(),
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
