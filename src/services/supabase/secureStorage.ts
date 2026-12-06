import * as SecureStore from 'expo-secure-store';

/**
 * Supabase session storage on the OS keychain/keystore. Sessions can exceed what a keychain entry
 * accepts, so values are split into chunks: `<key>.n` holds the count (written last, read first),
 * `<key>.<i>` holds chunk i. A missing chunk reads as "no session", so a torn write only means
 * signing in again, never a corrupted token.
 */
const CHUNK_SIZE = 1800;
const safeKey = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, '_');

async function readCount(base: string): Promise<number> {
  const raw = await SecureStore.getItemAsync(`${base}.n`);
  const n = raw === null ? 0 : Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 && n < 1000 ? n : 0;
}

async function removeChunks(base: string, from: number, to: number) {
  for (let i = from; i < to; i += 1) await SecureStore.deleteItemAsync(`${base}.${i}`);
}

export const secureSessionStorage = {
  async getItem(key: string): Promise<string | null> {
    const base = safeKey(key);
    const n = await readCount(base);
    if (n === 0) return null;
    const parts: string[] = [];
    for (let i = 0; i < n; i += 1) {
      const part = await SecureStore.getItemAsync(`${base}.${i}`);
      if (part === null) return null;
      parts.push(part);
    }
    return parts.join('');
  },
  async setItem(key: string, value: string): Promise<void> {
    const base = safeKey(key);
    const previous = await readCount(base);
    const chunks: string[] = [];
    for (let i = 0; i < value.length; i += CHUNK_SIZE) chunks.push(value.slice(i, i + CHUNK_SIZE));
    if (chunks.length === 0) chunks.push('');
    await SecureStore.deleteItemAsync(`${base}.n`);
    for (let i = 0; i < chunks.length; i += 1) {
      await SecureStore.setItemAsync(`${base}.${i}`, chunks[i], {
        keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
      });
    }
    await SecureStore.setItemAsync(`${base}.n`, String(chunks.length));
    if (previous > chunks.length) await removeChunks(base, chunks.length, previous);
  },
  async removeItem(key: string): Promise<void> {
    const base = safeKey(key);
    const n = await readCount(base);
    await SecureStore.deleteItemAsync(`${base}.n`);
    await removeChunks(base, 0, n);
  },
};
