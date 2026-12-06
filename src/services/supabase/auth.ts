import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { isSupabaseConfigured, supabase } from './client';

export type AuthStatus = 'disabled' | 'loading' | 'signedOut' | 'signedIn';

/**
 * Local-first: without Supabase settings the app runs fully on-device ("disabled").
 * With them, email/password accounts are available from the Profile tab.
 */
export function useAuthSession(): { status: AuthStatus; session: Session | null } {
  const [session, setSession] = useState<Session | null>(null);
  const [loaded, setLoaded] = useState(!isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoaded(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  if (!isSupabaseConfigured) return { status: 'disabled', session: null };
  if (!loaded) return { status: 'loading', session: null };
  return { status: session ? 'signedIn' : 'signedOut', session };
}

export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error('not-configured');
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

/** Returns true when the project requires email confirmation before the first sign-in. */
export async function signUp(email: string, password: string): Promise<boolean> {
  if (!supabase) throw new Error('not-configured');
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return !data.session;
}

export async function signOut() {
  await supabase?.auth.signOut();
}

export async function getAccessToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
