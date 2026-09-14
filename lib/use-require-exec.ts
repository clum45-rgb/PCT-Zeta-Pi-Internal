import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from './auth-context';
import { supabase } from './supabase';

export function isOverviewSegment(segments: string[]): boolean {
  return (
    segments[0] === 'overview' ||
    (segments[0] === '(tabs)' && segments[1] === 'overview')
  );
}

export function useRequireExec(active = true) {
  const { session, ready } = useAuth();
  const router = useRouter();
  const userId = session?.user.id;
  const [execId, setExecId] = useState<string | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      return;
    }

    let cancelled = false;

    supabase
      .from('users')
      .select('role')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) {
          return;
        }
        setExecId(!error && data?.role === 'exec' ? userId : null);
        setLoadedFor(userId);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const checking = !ready || (!!userId && loadedFor !== userId);
  const allowed = !!userId && execId === userId;

  useEffect(() => {
    if (!active || checking || allowed) {
      return;
    }
    router.replace('/');
  }, [active, allowed, checking, router]);

  return { allowed, checking };
}
