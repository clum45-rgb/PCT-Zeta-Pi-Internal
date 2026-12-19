import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { clearCache } from './cache';
import { supabase } from './supabase';

type AuthContextValue = {
  session: Session | null;
  ready: boolean;
};

const AuthContext = createContext<AuthContextValue>({
  session: null,
  ready: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const lastUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    function syncUser(nextSession: Session | null) {
      const nextId = nextSession?.user.id ?? null;
      if (lastUserIdRef.current !== null && lastUserIdRef.current !== nextId) {
        clearCache();
      }
      lastUserIdRef.current = nextId;
    }

    supabase.auth.getSession().then(({ data }) => {
      syncUser(data.session);
      setSession(data.session);
      setReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      syncUser(nextSession);
      setSession(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ session, ready }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
