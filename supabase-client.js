// supabase-client.js
const SUPABASE_URL = "https://zowosmozamihztwnhwed.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_CgPLYptrxAREcdWTjDYy1g_ZaeYsz8Z";

// `window.supabase` đến từ script CDN @supabase/supabase-js@2
window.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
