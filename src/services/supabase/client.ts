import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { secureSessionStorage } from './secureStorage';

/**
 * Only the project URL and the publishable (anon) key live in the app; both are public by design
 * and every table is protected by RLS. AI provider keys never ship in the bundle: they stay in
 * Supabase secrets and are used by the `ai-tutor` Edge Function.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

export const isSupabaseConfigured = /^https:\/\/.+/.test(url) && publishableKey.length > 20;

function storage() {
  if (Platform.OS === 'web') return typeof window === 'undefined' ? undefined : window.localStorage;
  return secureSessionStorage;
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, publishableKey, {
      auth: {
        storage: storage(),
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export const supabaseFunctionsUrl = isSupabaseConfigured ? `${url.replace(/\/$/, '')}/functions/v1` : '';

// Supabase guidance for React Native: refresh tokens only while the app is in the foreground.
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}
