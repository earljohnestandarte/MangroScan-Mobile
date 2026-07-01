import AsyncStorage from "@react-native-async-storage/async-storage";

const prefix = "mangroscan-field:";

export async function loadJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(`${prefix}${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function saveJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(`${prefix}${key}`, JSON.stringify(value));
}

export async function clearFieldDrafts(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys();
  const fieldKeys = keys.filter((key) => key.startsWith(prefix));
  await AsyncStorage.multiRemove(fieldKeys);
}
