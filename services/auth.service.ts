import * as authApi from "../src/api/endpoints/auth";
import { mapUser } from "../src/api/mappers/user";
import { clearStoredSession, getStoredSession, isExpired, setStoredSession } from "../src/auth/tokenStore";
import type { FieldUser } from "../types/domain";

export interface AuthResult {
  user: FieldUser;
}

export async function login(email: string, password: string): Promise<AuthResult> {
  const response = await authApi.login(email, password, "MangroScan Expo");
  await setStoredSession({ token: response.access_token, expiresAt: response.expires_at });
  return { user: mapUser(response.user, response.roles, undefined, response.permissions) };
}

export async function logout(): Promise<void> {
  try {
    await authApi.logout();
  } finally {
    await clearStoredSession();
  }
}

/** Checks whether a non-expired token is stored locally, clearing it if expired. Does not hit the network. */
export async function hasValidSession(): Promise<boolean> {
  const session = await getStoredSession();
  if (!session) return false;
  if (isExpired(session.expiresAt)) {
    await clearStoredSession();
    return false;
  }
  return true;
}

/** Refreshes the current user's profile from the server. Throws (e.g. NetworkError) when unreachable. */
export async function fetchCurrentUser(): Promise<FieldUser> {
  const response = await authApi.me();
  return mapUser(response.user, response.roles, response.organization, response.permissions);
}
