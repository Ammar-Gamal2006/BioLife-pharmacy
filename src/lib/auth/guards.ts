import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/types/database'

/**
 * Get the currently authenticated user or null.
 */
export async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

/**
 * Get the current user's profile from the database.
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return profile
}

/**
 * Require authentication. Returns the user or throws a response.
 * Use in API route handlers.
 */
export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) {
    throw new Response(
      JSON.stringify({ success: false, error: 'غير مصرح. يرجى تسجيل الدخول.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    )
  }
  return user
}

/**
 * Require admin role. Returns the user or throws a response.
 * Use in API route handlers.
 */
export async function requireAdmin() {
  const user = await requireAuth()
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    throw new Response(
      JSON.stringify({ success: false, error: 'غير مصرح. هذه العملية تتطلب صلاحيات المسؤول.' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    )
  }

  return user
}

/**
 * Check if the current user is an admin. Returns boolean.
 * Use when you don't want to throw an error.
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser()
  if (!user) return false

  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  return profile?.role === 'admin'
}
