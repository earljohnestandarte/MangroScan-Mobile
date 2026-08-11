const supabaseUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? "").trim();
const supabasePublishableKey = (
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
  ?? ""
).trim();

const missing = [
  supabaseUrl ? "" : "EXPO_PUBLIC_SUPABASE_URL",
  supabasePublishableKey ? "" : "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
].filter(Boolean);

export const mobileConfig = {
  supabaseUrl: supabaseUrl || "https://placeholder.supabase.co",
  supabasePublishableKey: supabasePublishableKey || "placeholder-publishable-key",
  maxMediaBytes: Number(process.env.EXPO_PUBLIC_MAX_MEDIA_BYTES ?? 5 * 1024 * 1024 * 1024),
  configured: missing.length === 0,
  configurationError: missing.length
    ? `Mobile Supabase is not configured. Set ${missing.join(" and ")} in .env.local, then restart Expo.`
    : null,
};

export function supabaseProjectId(): string {
  try {
    return new URL(mobileConfig.supabaseUrl).hostname.split(".")[0] ?? "";
  } catch {
    return "";
  }
}
