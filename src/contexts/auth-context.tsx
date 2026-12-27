"use client";

import * as React from "react";
import {
  login as loginApi,
  logout as logoutApi,
  getSession as getSessionApi,
  getStoredSession,
  persistSession,
  clearStoredSession,
  isSessionExpired,
  type LoginCredentials,
  type Session,
} from "@/lib/services/auth";

interface AuthContextType {
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextType | null>(null);

export function AuthProvider({
  children,
}: React.PropsWithChildren<{ children: React.ReactNode }>) {
  const [session, setSession] = React.useState<Session | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const refreshSession = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const stored = getStoredSession();

      // If we have a stored session and it's not expired, use it
      if (stored && !isSessionExpired(stored)) {
        setSession(stored);
      } else {
        // Otherwise, verify with the backend
        const apiSession = await getSessionApi();
        if (apiSession.isAuthenticated) {
          persistSession(apiSession);
          setSession(apiSession);
        } else {
          setSession(null);
          clearStoredSession();
        }
      }
    } catch {
      setSession(null);
      clearStoredSession();
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = React.useCallback(
    async (credentials: LoginCredentials) => {
      const authResponse = await loginApi(credentials);
      const newSession: Session = {
        user: authResponse.user,
        business: authResponse.business,
        isAuthenticated: true,
        accessToken: authResponse.accessToken,
      };
      persistSession(newSession);
      setSession(newSession);
    },
    []
  );

  const logout = React.useCallback(async () => {
    await logoutApi();
    clearStoredSession();
    setSession(null);
  }, []);

  // Initialize session on mount
  React.useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  if (!AuthContext) {
    throw new Error("AuthContext not initialized");
  }

  return (
    <AuthContext.Provider value={{ session, isAuthenticated: !!session, isLoading, login, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
