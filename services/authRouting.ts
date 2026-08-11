export type AuthRouteState = "loading" | "sign_in" | "authenticated";

export function resolveAuthRouteState(
  loading: boolean,
  hasOnlineSession: boolean,
  hasOfflineAccess: boolean
): AuthRouteState {
  if (loading) return "loading";
  return hasOnlineSession || hasOfflineAccess ? "authenticated" : "sign_in";
}
