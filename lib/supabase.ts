import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
// Supabase renamed the public client key from "anon key" to "publishable key";
// accept either variable name so old and new projects both work.
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Copy .env.local.example to .env.local and fill them in."
  )
}

// Singleton: a single browser client per tab. Sessions live in localStorage
// and OAuth callbacks are detected from the URL automatically.
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: "pkce",
  },
})

// Row shape of the `entries` table. created_at is filled by the database.
export interface EntryRow {
  id: string
  user_id: string
  name: string
  ayah: string
  translation: string
  main_idea: string
  created_at: string
}

// Shape consumed by the UI — adds a derived `day` (1-indexed by calendar date
// of creation, oldest first) so the existing day-by-day view still works.
export interface DisplayEntry extends EntryRow {
  day: number
}

// Derive a short display name for the contributor from Google's OAuth payload.
// We save this once at insert time so the home page doesn't need to join
// auth.users on every read.
export function deriveContributorName(user: {
  user_metadata?: { full_name?: string; name?: string } | null
  email?: string | null
}): string {
  const full = user.user_metadata?.full_name ?? user.user_metadata?.name ?? ""
  const firstWord = full.trim().split(/\s+/)[0]
  if (firstWord) return firstWord
  const emailPrefix = user.email?.split("@")[0] ?? ""
  return emailPrefix || "Anonymous"
}
