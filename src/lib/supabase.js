import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

function normalizeSupabaseUrl(url) {
  if (!url) return '';

  const normalized = url.replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error('Supabase URL must use HTTP or HTTPS.');
    }
    if (parsed.pathname !== '/') {
      throw new Error('VITE_SUPABASE_URL must be the Supabase project root URL.');
    }
    return parsed.origin;
  } catch (error) {
    throw new Error(`Invalid VITE_SUPABASE_URL: ${error.message}`);
  }
}

function getJwtRole(key) {
  const payload = key.split('.')[1];
  if (!payload) return null;
  try {
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded).role || null;
  } catch {
    return null;
  }
}

if (supabasePublishableKey && (
  supabasePublishableKey.startsWith('sb_secret_') || getJwtRole(supabasePublishableKey) === 'service_role'
)) {
  throw new Error('A Supabase secret/service-role key cannot be used in the browser. Configure a publishable or anon key instead.');
}

const normalizedSupabaseUrl = normalizeSupabaseUrl(supabaseUrl);

export const supabase = normalizedSupabaseUrl && supabasePublishableKey
  ? createClient(normalizedSupabaseUrl, supabasePublishableKey)
  : null;
