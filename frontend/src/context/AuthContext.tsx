import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import axios from "axios";
import { api, getApiConfigurationError, hasApiConfiguration, getErrorMessage } from "../lib/api";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  authError: string;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (username: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const refreshUser = useCallback(async () => {
    if (!hasApiConfiguration) {
      setUser(null);
      setAuthError(getApiConfigurationError());
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.data.user);
    } catch (error) {
      setUser(null);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setAuthError("");
      } else {
        setAuthError(getErrorMessage(error));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refreshUser(); }, [refreshUser]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    authError,
    signIn: async (email, password) => {
      const { data } = await api.post("/auth/login", { email, password });
      setUser(data.data.user);
      setAuthError("");
    },
    signUp: async (username, email, password) => {
      const { data } = await api.post("/auth/register", { username, email, password });
      setUser(data.data.user);
      setAuthError("");
    },
    signOut: async () => {
      await api.post("/auth/logout");
      setUser(null);
      setAuthError("");
    },
    refreshUser,
  }), [user, loading, authError, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
