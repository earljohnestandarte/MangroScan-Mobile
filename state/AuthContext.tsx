import type { Session } from "@supabase/supabase-js";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { authRepository } from "../services/authRepository";
import { offlineDatabase } from "../services/offlineDatabase";
import { supabase } from "../services/supabaseClient";
import type { FieldUser } from "../types/domain";

interface AuthContextValue {
  session: Session | null;
  user: FieldUser | null;
  loading: boolean;
  offlineAccess: boolean;
  error: string;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshAuthorization: () => Promise<FieldUser>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function message(error: unknown): string {
  return error instanceof Error ? error.message : "Authentication failed.";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<FieldUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineAccess, setOfflineAccess] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(true);
  const signingOut = useRef(false);

  const useOfflineFallback = useCallback(async (preferredUserId?: string) => {
    const cached = await authRepository.offlineProfile(preferredUserId);
    if (!mounted.current) return;
    setUser(cached);
    setOfflineAccess(Boolean(cached));
    if (!cached) setError("Sign in online once before using downloaded missions offline.");
  }, []);

  const refreshAuthorization = useCallback(async () => {
    const profile = await authRepository.loadAuthorization();
    if (mounted.current) {
      setUser(profile);
      setOfflineAccess(false);
      setError("");
    }
    return profile;
  }, []);

  useEffect(() => {
    mounted.current = true;
    void (async () => {
      try {
        await offlineDatabase.initialize();
        const restored = await authRepository.restoreSession();
        if (!mounted.current) return;
        setSession(restored);
        if (restored) {
          try {
            await refreshAuthorization();
          } catch (authorizationError) {
            await useOfflineFallback(restored.user.id);
            if (mounted.current) setError(message(authorizationError));
          }
        } else {
          await useOfflineFallback();
        }
      } catch (restoreError) {
        await useOfflineFallback();
        if (mounted.current) setError(message(restoreError));
      } finally {
        if (mounted.current) setLoading(false);
      }
    })();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        if (signingOut.current) {
          setUser(null);
          setOfflineAccess(false);
        } else {
          void useOfflineFallback();
        }
        return;
      }
      setTimeout(() => {
        void refreshAuthorization().catch(async (authorizationError) => {
          await useOfflineFallback(nextSession.user.id);
          if (mounted.current) setError(message(authorizationError));
        });
      }, 0);
    });

    return () => {
      mounted.current = false;
      listener.subscription.unsubscribe();
    };
  }, [refreshAuthorization, useOfflineFallback]);

  const signIn = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError("");
    try {
      const profile = await authRepository.signIn(email, password);
      const restored = await authRepository.restoreSession();
      setSession(restored);
      setUser(profile);
      setOfflineAccess(false);
    } catch (signInError) {
      setError(message(signInError));
      throw signInError;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    const userId = user?.id;
    signingOut.current = true;
    setLoading(true);
    try {
      await authRepository.signOut(userId);
      setSession(null);
      setUser(null);
      setOfflineAccess(false);
      setError("");
    } finally {
      signingOut.current = false;
      setLoading(false);
    }
  }, [user?.id]);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user,
    loading,
    offlineAccess,
    error,
    signIn,
    signOut,
    refreshAuthorization,
  }), [session, user, loading, offlineAccess, error, signIn, signOut, refreshAuthorization]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
