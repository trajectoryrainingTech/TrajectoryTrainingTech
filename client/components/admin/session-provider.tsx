'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ApiRequestError, apiFetch } from '@/lib/api';
import type { AdminRole } from '@trajectory/shared';

export interface AdminSession {
  id: string;
  email: string;
  role: AdminRole;
}

interface SessionValue {
  admin: AdminSession | null;
  /** True until the first /auth/me call resolves. */
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: (scope?: 'current' | 'all') => Promise<void>;
  reload: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({
  children,
  initialAdmin = null,
}: {
  children: ReactNode;
  /** Provided by the server layout when it can read the session, so the shell does not flash. */
  initialAdmin?: AdminSession | null;
}) {
  const [admin, setAdmin] = useState<AdminSession | null>(initialAdmin);
  const [loading, setLoading] = useState(initialAdmin === null);

  const reload = useCallback(async () => {
    try {
      const data = await apiFetch<{ admin: AdminSession }>('/auth/me', { noRefresh: true });
      setAdmin(data.admin);
    } catch (error) {
      // A 401 here simply means "not signed in" — not an error worth surfacing.
      if (!(error instanceof ApiRequestError) || error.status !== 401) {
        // Anything else is still treated as signed out, but logged for diagnosis.
        console.warn('Session check failed', error);
      }
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const signIn = useCallback(async (email: string, password: string) => {
    const data = await apiFetch<{ admin: AdminSession }>('/auth/login', {
      method: 'POST',
      body: { email, password },
      noRefresh: true,
    });
    setAdmin(data.admin);
    setLoading(false);
  }, []);

  const signOut = useCallback(async (scope: 'current' | 'all' = 'current') => {
    const path = scope === 'all' ? '/auth/logout-all' : '/auth/logout';
    try {
      await apiFetch(path, { method: 'POST', noRefresh: true });
    } finally {
      setAdmin(null);
    }
  }, []);

  const value = useMemo(
    () => ({ admin, loading, signIn, signOut, reload }),
    [admin, loading, signIn, signOut, reload],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used inside <SessionProvider>');
  return context;
}
