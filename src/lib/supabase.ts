import { createClient, SupabaseClient } from '@supabase/supabase-js';

// ─── Public (browser) client ────────────────────────────────────────────────
// NEXT_PUBLIC_* vars are inlined at build time and are safe for the browser.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = (): boolean => {
  return (
    typeof supabaseUrl === 'string' &&
    supabaseUrl.trim() !== '' &&
    !supabaseUrl.includes('your-project') &&
    typeof supabaseAnonKey === 'string' &&
    supabaseAnonKey.trim() !== '' &&
    !supabaseAnonKey.includes('your-') 
  );
};

/**
 * Browser-safe Supabase client using the anon (publishable) key.
 * Returns null when Supabase is not configured — the app falls back to
 * localStorage demo mode automatically.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ─── Server-only client (service role) ──────────────────────────────────────
// Used in API routes only. NEVER import this in client components.
// The service role key is a SECRET and must stay in SUPABASE_SERVICE_ROLE_KEY
// (without the NEXT_PUBLIC_ prefix).
export function getServiceSupabase(): SupabaseClient | null {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (
    !isSupabaseConfigured() ||
    !serviceKey.trim() ||
    serviceKey.includes('your-')
  ) {
    return null;
  }
  return createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
