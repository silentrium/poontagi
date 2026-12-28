// supabase-client.js
const SUPABASE_URL = "https://zowosmozamihztwnhwed.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_CgPLYptrxAREcdWTjDYy1g_ZaeYsz8Z";

if (window.supabase) {
    window.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
} else {
    console.error("Chưa tải được thư viện Supabase CDN.");
}
