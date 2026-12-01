import { createClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "")

const isSupabaseConfigured = Boolean(
  supabaseUrl && supabasePublishableKey && apiUrl
)

const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null

export { apiUrl, isSupabaseConfigured, supabase }
