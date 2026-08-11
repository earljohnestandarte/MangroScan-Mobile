import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const CHUNK_SIZE = 1800;
const service = "mangroscan.supabase.session";

function safeKey(key: string): string {
  return `mangroscan.${key.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
}

function chunkKey(key: string, index: number): string {
  return `${safeKey(key)}.${index}`;
}

function isWebServer(): boolean {
  return Platform.OS === "web" && typeof window === "undefined";
}

async function removeNative(key: string): Promise<void> {
  const countRaw = await SecureStore.getItemAsync(`${safeKey(key)}.count`, {
    keychainService: service,
  });
  const count = Number(countRaw ?? 0);
  await Promise.all([
    ...Array.from({ length: Number.isFinite(count) ? count : 0 }, (_, index) =>
      SecureStore.deleteItemAsync(chunkKey(key, index), { keychainService: service })
    ),
    SecureStore.deleteItemAsync(`${safeKey(key)}.count`, { keychainService: service }),
  ]);
}

export const secureSessionStorage = {
  async getItem(key: string): Promise<string | null> {
    if (isWebServer()) return null;
    if (Platform.OS === "web") return AsyncStorage.getItem(safeKey(key));
    const countRaw = await SecureStore.getItemAsync(`${safeKey(key)}.count`, {
      keychainService: service,
    });
    if (!countRaw) return null;
    const count = Number(countRaw);
    if (!Number.isInteger(count) || count < 1) return null;
    const chunks = await Promise.all(
      Array.from({ length: count }, (_, index) =>
        SecureStore.getItemAsync(chunkKey(key, index), { keychainService: service })
      )
    );
    return chunks.some((chunk) => chunk == null) ? null : chunks.join("");
  },

  async setItem(key: string, value: string): Promise<void> {
    if (isWebServer()) return;
    if (Platform.OS === "web") {
      await AsyncStorage.setItem(safeKey(key), value);
      return;
    }
    await removeNative(key);
    const chunks = Array.from(
      { length: Math.max(1, Math.ceil(value.length / CHUNK_SIZE)) },
      (_, index) => value.slice(index * CHUNK_SIZE, (index + 1) * CHUNK_SIZE)
    );
    await Promise.all(
      chunks.map((chunk, index) =>
        SecureStore.setItemAsync(chunkKey(key, index), chunk, {
          keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
          keychainService: service,
        })
      )
    );
    await SecureStore.setItemAsync(`${safeKey(key)}.count`, String(chunks.length), {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
      keychainService: service,
    });
  },

  async removeItem(key: string): Promise<void> {
    if (isWebServer()) return;
    if (Platform.OS === "web") {
      await AsyncStorage.removeItem(safeKey(key));
      return;
    }
    await removeNative(key);
  },
};
