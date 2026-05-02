import { createClient } from "@supabase/supabase-js";

/**
 * Public Supabase client for storefront reads.
 * Uses the anon key — fine for product browsing, cart, and the public site.
 * Server-only routes (checkout, webhook) use the service-role version below.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY. See .env.example."
    );
  }
  return createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Service-role Supabase — bypasses RLS, server-only. Use for write-side from
 * webhook handlers (e.g., Stripe → orders) and internal admin scripts.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const sr = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !sr) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY for server actions."
    );
  }
  return createClient(url, sr, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
