import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Public read client with no cookies, so public pages can use ISR caching.
export function createPublicClient() {
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
}
