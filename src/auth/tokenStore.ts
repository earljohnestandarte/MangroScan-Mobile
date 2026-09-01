import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "mangroscan-auth:token";
const EXPIRES_AT_KEY = "mangroscan-auth:expires-at";

const secureOptions: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED,
};

export interface StoredSession {
  token: string;
  expiresAt: string;
}

export async function getStoredSession(): Promise<StoredSession | null> {
  const [token, expiresAt] = await Promise.all([
    SecureStore.getItemAsync(TOKEN_KEY, secureOptions),
    SecureStore.getItemAsync(EXPIRES_AT_KEY, secureOptions),
  ]);
  if (!token || !expiresAt) return null;
  return { token, expiresAt };
}

export async function setStoredSession(session: StoredSession): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(TOKEN_KEY, session.token, secureOptions),
    SecureStore.setItemAsync(EXPIRES_AT_KEY, session.expiresAt, secureOptions),
  ]);
}

export async function clearStoredSession(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(TOKEN_KEY, secureOptions),
    SecureStore.deleteItemAsync(EXPIRES_AT_KEY, secureOptions),
  ]);
}

export function isExpired(expiresAt: string): boolean {
  const expiry = new Date(expiresAt).getTime();
  if (Number.isNaN(expiry)) return true;
  return Date.now() >= expiry;
}
