import { createClient } from '@supabase/supabase-js';
import { readGoogleCallback } from './authRoutes';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const invalidSessionCodes = new Set(['bad_jwt', 'session_expired', 'session_not_found', 'user_banned', 'user_not_found']);

// Capture the return before Supabase removes the OAuth parameters from the URL.
export const initialGoogleCallback = readGoogleCallback(new URL(window.location.href));
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function checkSessionUser(userId, accessToken, signal) {
  const endpoint = new URL('auth/v1/user', `${supabaseUrl.replace(/\/+$/, '')}/`);
  const response = await fetch(endpoint, {
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${accessToken}`,
      'X-Supabase-Api-Version': '2024-01-01',
    },
    cache: 'no-store',
    signal,
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const rejected = response.status < 500 && invalidSessionCodes.has(body?.code ?? body?.error_code);
    if (response.status === 401 || rejected) return 'invalid';
    return 'error';
  }
  if (!body?.id) return 'error';
  return body.id === userId ? 'verified' : 'invalid';
}

export function createSessionDataClient(accessToken) {
  return createClient(supabaseUrl, supabaseAnonKey, {
    accessToken: async () => accessToken,
  });
}
