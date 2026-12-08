import { createClient } from '@supabase/supabase-js'

// Set in .env.local for development and in the Vercel project's Environment Variables for the live site.
// The anon (publishable) key is meant to be public: row level security in supabase/schema.sql protects the data.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && key
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null
