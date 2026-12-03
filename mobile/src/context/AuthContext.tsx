import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi, setOnSessionExpired } from '@/lib/api';
import { clearOfflineCache, tokenStorage } from '@/lib/storage';
import type { IUser } from '@/types';

interface AuthContextValue {
  user: IUser | null;
  isHydrated: boolean;
  isAuthenticated: boolean;
  signIn: (
    user: IUser,
    accessToken: string,
    refreshToken?: string
  ) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const queryClient = useQueryClient();

  const clearSessionState = useCallback(async () => {
    await tokenStorage.clearTokens();
    clearOfflineCache();
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  useEffect(() => {
    setOnSessionExpired(() => {
      void clearSessionState();
    });
    return () => setOnSessionExpired(null);
  }, [clearSessionState]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const token = await tokenStorage.getAccessToken();
        if (!token) {
          if (mounted) setUser(null);
          return;
        }
        const res = await authApi.getMe();
        if (mounted) setUser(res.data.user);
      } catch {
        if (mounted) setUser(null);
      } finally {
        if (mounted) setIsHydrated(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const signIn = useCallback(
    async (userData: IUser, accessToken: string, refreshToken?: string) => {
      await tokenStorage.setTokens(accessToken, refreshToken);
      setUser(userData);
    },
    []
  );

  const signOut = useCallback(async () => {
    try {
      const refreshToken = await tokenStorage.getRefreshToken();
      await authApi.logout(refreshToken);
    } catch {
      // Proceed with local cleanup even if network is offline
    } finally {
      await clearSessionState();
    }
  }, [clearSessionState]);

  const refreshUser = useCallback(async () => {
    const res = await authApi.getMe();
    setUser(res.data.user);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isHydrated,
        isAuthenticated: !!user,
        signIn,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
