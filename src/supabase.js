import { createClient } from '@supabase/supabase-js'

// Set in .env.local for development and in the Vercel project's Environment Variables for the live site.
// The anon (publishable) key is meant to be public: row level security in supabase/schema.sql protects the data.
// the project address only: a copied API address ending in /rest/v1/ (or a stray slash or space) is trimmed back to it
const url = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/(rest|auth)\/v1\/?$/, '').replace(/\/+$/, '')
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

// pkce: after Google, the address holds a one-time code that only this browser can use, never the sign-in itself
export const supabase = url && key
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } })
  : null
export { url as authUrl, key as authKey }
