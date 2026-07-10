import {createClient} from "@supabase/supabase-js";

const firstFilledEnv = (...values) => values.find((value) => value && value.trim() !== "");

const supabaseUrl = firstFilledEnv(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPERBASE_URL,
);
const supabaseKey = firstFilledEnv(
    import.meta.env.VITE_SUPABASE_ANON_KEY,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    import.meta.env.VITE_SUPERBASE_PUBLISHABLE_KEY,
);

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseKey);

export const supabase = hasSupabaseConfig
    ? createClient(supabaseUrl, supabaseKey)
    : null;
