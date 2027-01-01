import {createContext, useCallback, useContext, useMemo, type ReactNode} from 'react';
import {authClient, useSession} from '../lib/auth-client';
import {normalizeRole, type AppRole} from '../config/roles';

export interface AccountUser {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  banned: boolean;
  createdAt: string | Date | null;
}

interface AuthContextValue {
  user: AccountUser | null;
  isPending: boolean;
  isSignedIn: boolean;
  role: AppRole | null;
  isAdmin: boolean;
  refresh: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}: {children: ReactNode}) {
  const {data, isPending, refetch} = useSession();

  const signOut = useCallback(async () => {
    await authClient.signOut();
    await refetch();
  }, [refetch]);

  const value = useMemo<AuthContextValue>(() => {
    const raw = data?.user as unknown as Record<string, unknown> | undefined;
    const user: AccountUser | null = raw
      ? {
          id: String(raw.id ?? ''),
          name: String(raw.name ?? ''),
          email: String(raw.email ?? ''),
          role: normalizeRole(raw.role),
          banned: Boolean(raw.banned),
          createdAt: (raw.createdAt as string | Date | undefined) ?? null,
        }
      : null;

    return {
      user,
      isPending,
      isSignedIn: Boolean(user),
      role: user?.role ?? null,
      isAdmin: user?.role === 'admin',
      refresh: () => {
        void refetch();
      },
      signOut,
    };
  }, [data, isPending, refetch, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
