import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import type { UserRole } from '../types';
import { useAuth } from './auth-context';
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

export function useRequireExec(active = true, roles: UserRole[] = EXEC_ONLY) {
  const { session, ready } = useAuth();
  const router = useRouter();
  const userId = session?.user.id;
  const rolesKey = roles.join(',');
  const [allowedId, setAllowedId] = useState<string | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const allowedRoles = rolesKey.split(',');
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
        setAllowedId(
          !error && data?.role && allowedRoles.includes(data.role)
            ? userId
            : null
        );
        setLoadedFor(userId);
      });

    return () => {
      cancelled = true;
    };
  }, [rolesKey, userId]);

  const checking = !ready || (!!userId && loadedFor !== userId);
  const allowed = !!userId && allowedId === userId;

  useEffect(() => {
    if (!active || checking || allowed) {
      return;
    }
    router.replace('/');
  }, [active, allowed, checking, router]);

  return { allowed, checking };
}
