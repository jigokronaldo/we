import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export function createClient() {
  return createSupabaseClient(
    import.meta.env.VITE_SUPERBASE_URL,
    import.meta.env.VITE_SUPERBASE_PUBLISHABLE_KEY,
  );
}
export const supabase = createSupabaseClient(
    import.meta.env.VITE_SUPERBASE_URL,
    import.meta.env.VITE_SUPERBASE_PUBLISHABLE_KEY
);