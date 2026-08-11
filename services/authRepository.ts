import type { Session } from "@supabase/supabase-js";
import { mobileConfig } from "../config/env";
import type { FieldUser } from "../types/domain";
import { mapAuthorization, type AuthorizationRow } from "./authMapping";
import { offlineDatabase } from "./offlineDatabase";
import { supabase } from "./supabaseClient";
import { hasOfflineAccess } from "./domainPolicies";

export const authRepository = {
  async restoreSession(): Promise<Session | null> {
    if (!mobileConfig.configured) return null;
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },

  async loadAuthorization(): Promise<FieldUser> {
    const { data, error } = await supabase.rpc("get_current_authorization").maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Your MangroScan authorization could not be loaded.");
    const profile = mapAuthorization(data as AuthorizationRow);
    await offlineDatabase.cacheProfile(profile);
    return profile;
  },

  async signIn(email: string, password: string): Promise<FieldUser> {
    if (!mobileConfig.configured) {
      throw new Error(mobileConfig.configurationError ?? "Supabase is not configured.");
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    return this.loadAuthorization();
  },

  async signOut(userId?: string): Promise<void> {
    if (userId) await offlineDatabase.removeCachedProfile(userId);
    if (mobileConfig.configured) await supabase.auth.signOut({ scope: "local" });
  },

  async offlineProfile(preferredUserId?: string): Promise<FieldUser | null> {
    const profile = await offlineDatabase.getCachedProfile(preferredUserId);
    const downloaded = profile
      ? await offlineDatabase.hasDownloadedMissions(profile.id)
      : false;
    return hasOfflineAccess(profile, downloaded) ? profile : null;
  },
};
