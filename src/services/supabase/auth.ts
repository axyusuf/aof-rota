import { isSupabaseConfigured, supabase, supabaseFunctionsUrl } from './client';

/**
 * No accounts, no personal data. When the student first uses an AI feature the app opens an
 * anonymous Supabase session; its token only lets the `ai-tutor` function apply a fair-use limit.
 */
let pending: Promise<string | null> | null = null;

export async function getAccessToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  if (data.session?.access_token) return data.session.access_token;
  // One sign-in at a time even if several AI calls start together.
  pending ??= supabase.auth
    .signInAnonymously()
    .then(({ data: signed, error }) => (error ? null : (signed.session?.access_token ?? null)))
    .finally(() => {
      pending = null;
    });
  return pending;
}

/**
 * Deletes the anonymous identity and its usage log on the server, then signs out locally.
 * Called from "Tüm verileri sıfırla"; failures are ignored because no personal data is stored.
 */
export async function deleteRemoteIdentity(): Promise<void> {
  if (!supabase || !isSupabaseConfigured) return;
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) {
    try {
      await fetch(`${supabaseFunctionsUrl}/ai-tutor`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          apikey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
        },
        body: JSON.stringify({ action: 'delete_me' }),
      });
    } catch {
      // Offline: the anonymous row stays until it ages out; it holds no personal data.
    }
  }
  await supabase.auth.signOut({ scope: 'local' });
}
