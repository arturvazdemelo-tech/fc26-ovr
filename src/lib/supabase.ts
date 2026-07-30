import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

/**
 * O app funciona 100% offline (a calculadora e pura). O Supabase so entra
 * quando o usuario quer salvar/compartilhar, entao um projeto sem env vars
 * ainda roda -- so nao salva.
 */
export const isSupabaseConfigured = Boolean(url && key)

export const supabase = isSupabaseConfigured
  ? createClient(url!, key!, { auth: { persistSession: false } })
  : null

export function requireSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase nao configurado. Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.',
    )
  }
  return supabase
}
