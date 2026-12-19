import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import { isAuthRetryableFetchError, type Session } from '@supabase/supabase-js';
import { clearCache } from './cache';
import {
  consumeIncomingPasswordRecovery,
  consumePasswordRecoveryUrl,
} from './password-recovery';
import { supabase } from './supabase';

type AuthContextValue = {
  session: Session | null;
  ready: boolean;
  restoreFailed: boolean;
  recovering: boolean;
  completePasswordRecovery: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  session: null,
  ready: false,
  restoreFailed: false,
  recovering: false,
  completePasswordRecovery: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [restoreFailed, setRestoreFailed] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const lastUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    function syncUser(nextSession: Session | null) {
      const nextId = nextSession?.user.id ?? null;
      if (lastUserIdRef.current !== null && lastUserIdRef.current !== nextId) {
        clearCache();
      }
      lastUserIdRef.current = nextId;
    }

    let cancelled = false;

    void (async () => {
      try {
        const recovered = await consumeIncomingPasswordRecovery();
        if (cancelled) {
          return;
        }
        if (recovered) {
          setRecovering(true);
        }

        const { data, error } = await supabase.auth.getSession();
        if (cancelled) {
          return;
        }
        syncUser(data.session);
        setSession(data.session);
        setRestoreFailed(isAuthRetryableFetchError(error));
        setReady(true);
      } catch {
        if (cancelled) {
          return;
        }
        setRestoreFailed(true);
        setReady(true);
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      syncUser(nextSession);
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') {
        setRecovering(true);
      }
      if (event === 'SIGNED_OUT') {
        setRecovering(false);
      }
      if (nextSession) {
        setRestoreFailed(false);
      }
    });

    const linkingSubscription =
      Platform.OS === 'web'
        ? null
        : Linking.addEventListener('url', ({ url }) => {
            void consumePasswordRecoveryUrl(url).then((recovered) => {
              if (recovered) {
                setRecovering(true);
              }
            });
          });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
      linkingSubscription?.remove();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        ready,
        restoreFailed,
        recovering,
        completePasswordRecovery: () => setRecovering(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
