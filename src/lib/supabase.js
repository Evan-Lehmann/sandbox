import { createClient } from '@supabase/supabase-js';
import { readGoogleCallback } from './authRoutes';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Capture the return before Supabase removes the OAuth parameters from the URL.
export const initialGoogleCallback = readGoogleCallback(new URL(window.location.href));
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export function createSessionDataClient(accessToken) {
  return createClient(supabaseUrl, supabaseAnonKey, {
    accessToken: async () => accessToken,
  });
}
