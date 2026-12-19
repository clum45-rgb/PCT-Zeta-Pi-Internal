import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { User } from '../types';
import {
  dedupeFetch,
  getCached,
  isCacheFresh,
  setCached,
  subscribeCache,
} from './cache';
import { displayName, initialsFromNames } from './dates';
import { EVENT_TASK_ROLES, EXEC_ROLES, isUserRole } from './roles';
import { supabase } from './supabase';
import { useAuth } from './auth-context';

const PROFILE_COLUMNS =
  'id, email, first_name, last_name, name, role, role_title, committee, phone, avatar_url, created_at';
const EMPTY_CHAPTER_DETAILS = {
  pledge_class: null,
  family_line: null,
  graduation: null,
  hometown: null,
};

function splitLegacyName(name: string | null | undefined, email: string) {
  const fallback = email.split('@')[0] || 'Member';
  if (!name?.trim()) {
    return { first_name: fallback, last_name: '' };
  }
  const parts = name.trim().split(/\s+/);
  return {
    first_name: parts[0] || fallback,
    last_name: parts.slice(1).join(' '),
  };
}

export async function loadProfileUser(
  profileId: string,
  emailFallback: string
): Promise<User> {
  const cacheKey = `profile:${profileId}`;
  const nameFallback = emailFallback.split('@')[0] || 'Member';

  return dedupeFetch(cacheKey, async (): Promise<User> => {
    const result = await supabase
      .from('users')
      .select(
        `${PROFILE_COLUMNS}, pledge_class, family_line, graduation, hometown`
      )
      .eq('id', profileId)
      .maybeSingle();

    let { data } = result;

    // Keep serving the existing profile fields during a staggered DB rollout.
    if (result.error?.code === '42703' || result.error?.code === 'PGRST204') {
      const previous = await supabase
        .from('users')
        .select(PROFILE_COLUMNS)
        .eq('id', profileId)
        .maybeSingle();
      data = previous.data
        ? { ...previous.data, ...EMPTY_CHAPTER_DETAILS }
        : null;
    }

    if (!data) {
      const fallback = await supabase
        .from('users')
        .select('id, email, name, role, committee, phone, created_at')
        .eq('id', profileId)
        .maybeSingle();
      data = fallback.data
        ? {
            ...fallback.data,
            first_name: null,
            last_name: null,
            avatar_url: null,
            role_title: null,
            ...EMPTY_CHAPTER_DETAILS,
          }
        : null;
    }

    const resolved: User =
      data && isUserRole(data.role)
        ? (() => {
            const legacy = splitLegacyName(
              data.name,
              data.email ?? emailFallback
            );
            return {
              id: data.id,
              email: data.email,
              first_name: data.first_name || legacy.first_name,
              last_name: data.last_name ?? legacy.last_name,
              role: data.role,
              role_title: data.role_title?.trim() || null,
              committee: data.committee,
              pledge_class: data.pledge_class ?? null,
              family_line: data.family_line ?? null,
              graduation: data.graduation ?? null,
              hometown: data.hometown ?? null,
              phone: data.phone ?? null,
              avatar_url: data.avatar_url ?? null,
              created_at: data.created_at,
            };
          })()
        : {
            id: profileId,
            email: emailFallback,
            first_name: nameFallback,
            last_name: '',
            role: 'active',
            role_title: null,
            committee: null,
            ...EMPTY_CHAPTER_DETAILS,
            phone: null,
            avatar_url: null,
            created_at: '',
          };

    setCached(cacheKey, resolved);
    setCached(`role:${profileId}`, resolved.role);
    return resolved;
  });
}

export function useProfile() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const key = userId ? `profile:${userId}` : null;
  const emailFallback = session?.user.email ?? '';
  const nameFallback = emailFallback.split('@')[0] || 'Member';

  const [user, setUser] = useState<User | null>(
    () => (key ? getCached<User>(key) : undefined) ?? null
  );
  const [loading, setLoading] = useState(
    () => !!key && getCached<User>(key) === undefined
  );

  useEffect(() => {
    if (!key) {
      return;
    }
    return subscribeCache(key, () => {
      const next = getCached<User>(key);
      if (next) {
        setUser(next);
        setLoading(false);
      }
    });
  }, [key]);

  useFocusEffect(
    useCallback(() => {
      if (!userId || !key) {
        setUser(null);
        setLoading(false);
        return;
      }

      const cached = getCached<User>(key);
      if (cached) {
        setUser(cached);
        setLoading(false);
        if (isCacheFresh(key)) {
          return;
        }
      } else {
        setLoading(true);
      }

      const profileId = userId;
      let cancelled = false;

      async function load() {
        const next = await loadProfileUser(profileId, emailFallback);

        if (cancelled) {
          return;
        }

        setUser(next);
        setLoading(false);
      }

      void load();
      return () => {
        cancelled = true;
      };
    }, [userId, key, emailFallback])
  );

  const firstName = user?.first_name || nameFallback;
  const lastName = user?.last_name ?? '';
  const role = user?.role ?? 'active';
  const canManageEventsAndTasks = EVENT_TASK_ROLES.includes(role);

  return {
    user,
    loading,
    firstName,
    lastName,
    fullName: displayName(firstName, lastName),
    initials: initialsFromNames(firstName, lastName),
    avatarUrl: user?.avatar_url ?? null,
    role,
    isInactive: role === 'inactive',
    isExec: EXEC_ROLES.includes(role),
    isAdmin: role === 'admin',
    canCreateEvents: canManageEventsAndTasks,
    canManageTasks: canManageEventsAndTasks,
  };
}
