import { createClient as createSupabaseClient } from '@supabase/supabase-js'

/**
 * Creates a Supabase admin client using the SERVICE_ROLE_KEY.
 * This client bypasses RLS and should ONLY be used for:
 * - Admin operations (user role management)
 * - Server-side privileged queries
 * 
 * NEVER expose this to the browser.
 */
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}
