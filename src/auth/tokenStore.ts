import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "mangroscan-auth.token";
const EXPIRES_AT_KEY = "mangroscan-auth.expires-at";

const secureOptions: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED,
};

// expo-secure-store has no web implementation (its web module is an empty stub that throws on any call).
// Native platforms use the Keychain/Keystore-backed SecureStore; web falls back to AsyncStorage (localStorage).
const getItem = Platform.OS === "web" ? AsyncStorage.getItem : (key: string) => SecureStore.getItemAsync(key, secureOptions);
const setItem = Platform.OS === "web" ? AsyncStorage.setItem : (key: string, value: string) => SecureStore.setItemAsync(key, value, secureOptions);
const removeItem = Platform.OS === "web" ? AsyncStorage.removeItem : (key: string) => SecureStore.deleteItemAsync(key, secureOptions);

export interface StoredSession {
  token: string;
  expiresAt: string;
}

export async function getStoredSession(): Promise<StoredSession | null> {
  const [token, expiresAt] = await Promise.all([getItem(TOKEN_KEY), getItem(EXPIRES_AT_KEY)]);
  if (!token || !expiresAt) return null;
  return { token, expiresAt };
}

export async function setStoredSession(session: StoredSession): Promise<void> {
  await Promise.all([setItem(TOKEN_KEY, session.token), setItem(EXPIRES_AT_KEY, session.expiresAt)]);
}

export async function clearStoredSession(): Promise<void> {
  await Promise.all([removeItem(TOKEN_KEY), removeItem(EXPIRES_AT_KEY)]);
}

export function isExpired(expiresAt: string): boolean {
  const expiry = new Date(expiresAt).getTime();
  if (Number.isNaN(expiry)) return true;
  return Date.now() >= expiry;
}
