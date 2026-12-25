// supabase-client.js
const SUPABASE_URL = "https://YOUR_PROJECT_REF.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_YOUR_KEY_HERE";

// `window.supabase` đến từ script CDN @supabase/supabase-js@2
window.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);