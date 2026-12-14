"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiRequest, clearTokens, getAccessToken, getRefreshToken, saveTokens } from "@/lib/api";
import type { User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  reloadUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const reloadUser = useCallback(async () => {
    if (!getAccessToken()) { setUser(null); return; }
    try {
      const me = await apiRequest<User>("/auth/me/");
      setUser(me);
    } catch {
      setUser(null);
      clearTokens();
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (getAccessToken()) {
        try {
          const me = await apiRequest<User>("/auth/me/");
          if (active) setUser(me);
        } catch {
          if (active) { setUser(null); clearTokens(); }
        }
      }
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const result = await apiRequest<{ access: string; refresh: string; user: User }>("/auth/login/", {
      method: "POST", auth: false, retryAuth: false, body: JSON.stringify({ username, password }),
    });
    saveTokens(result.access, result.refresh);
    setUser(result.user);
  }, []);

  const logout = useCallback(async () => {
    const refresh = getRefreshToken();
    try {
      if (refresh) await apiRequest("/auth/logout/", { method: "POST", body: JSON.stringify({ refresh }) });
    } finally {
      clearTokens();
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout, reloadUser }), [user, loading, login, logout, reloadUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
  }, [loading, user, router, pathname]);
  if (loading || !user) return <div className="screen-loading"><span className="spinner"/><span>Loading your workspace…</span></div>;
  return <>{children}</>;
}
