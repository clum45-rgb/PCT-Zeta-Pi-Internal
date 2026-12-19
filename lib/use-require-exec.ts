import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import type { User, UserRole } from '../types';
import { useAuth } from './auth-context';
import { dedupeFetch, getCached, isCacheFresh, setCached } from './cache';
import { supabase } from './supabase';

const EXEC_ONLY: UserRole[] = ['exec', 'admin'];

export function isOverviewSegment(segments: string[]): boolean {
  return (
    segments[0] === 'overview' ||
    (segments[0] === '(tabs)' && segments[1] === 'overview')
  );
}

export function isEventCreateSegment(segments: string[]): boolean {
  return (
    (segments[0] === 'event' && segments[1] === 'new') ||
    (segments[0] === 'event' && segments[1] === 'edit')
  );
}

export function isTaskCreateSegment(segments: string[]): boolean {
  return (
    (segments[0] === 'task' && segments[1] === 'new') ||
    (segments[0] === 'task' && segments[1] === 'edit')
  );
}

function cachedRoleFor(userId: string | undefined): string | undefined {
  if (!userId) {
    return undefined;
  }
  const role = getCached<string | null>(`role:${userId}`);
  if (role !== undefined) {
    return role ?? undefined;
  }
  return getCached<User>(`profile:${userId}`)?.role;
}

export function useRequireExec(active = true, roles: UserRole[] = EXEC_ONLY) {
  const { session, ready } = useAuth();
  const router = useRouter();
  const userId = session?.user.id;
  const rolesKey = roles.join(',');
  const [fetched, setFetched] = useState<{
    userId: string;
    role: string | null;
  } | null>(null);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const key = `role:${userId}`;
    const existing = cachedRoleFor(userId);
    if (
      existing !== undefined &&
      (isCacheFresh(key) || isCacheFresh(`profile:${userId}`))
    ) {
      return;
    }

    let cancelled = false;

    void dedupeFetch(key, async () => {
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', userId)
        .maybeSingle();
      if (!error) {
        setCached(key, data?.role ?? null);
      }
      return { role: error ? null : (data?.role ?? null) };
    }).then(({ role }) => {
      if (cancelled) {
        return;
      }
      setFetched({ userId, role });
    });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const role =
    userId && fetched?.userId === userId
      ? fetched.role
      : (cachedRoleFor(userId) ?? undefined);
  const checking = !ready || (!!userId && role === undefined);
  const allowed =
    !!userId && typeof role === 'string' && rolesKey.split(',').includes(role);

  useEffect(() => {
    if (!active || checking || allowed) {
      return;
    }
    router.replace('/');
  }, [active, allowed, checking, router]);

  return { allowed, checking };
}
