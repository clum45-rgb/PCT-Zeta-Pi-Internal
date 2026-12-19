import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { isAuthRetryableFetchError, type Session } from '@supabase/supabase-js';
import { clearCache } from './cache';
import { supabase } from './supabase';

type AuthContextValue = {
  session: Session | null;
  ready: boolean;
  restoreFailed: boolean;
};

const AuthContext = createContext<AuthContextValue>({
  session: null,
  ready: false,
  restoreFailed: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [restoreFailed, setRestoreFailed] = useState(false);
  const lastUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    function syncUser(nextSession: Session | null) {
      const nextId = nextSession?.user.id ?? null;
      if (lastUserIdRef.current !== null && lastUserIdRef.current !== nextId) {
        clearCache();
      }
      lastUserIdRef.current = nextId;
    }

    void supabase.auth.getSession().then(
      ({ data, error }) => {
        syncUser(data.session);
        setSession(data.session);
        setRestoreFailed(isAuthRetryableFetchError(error));
        setReady(true);
      },
      () => {
        setRestoreFailed(true);
        setReady(true);
      }
    );

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      syncUser(nextSession);
      setSession(nextSession);
      if (nextSession) {
        setRestoreFailed(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ session, ready, restoreFailed }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
