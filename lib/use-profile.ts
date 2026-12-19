import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { User, UserRole } from '../types';
import {
  dedupeFetch,
  getCached,
  isCacheFresh,
  setCached,
  subscribeCache,
} from './cache';
import { displayName, initialsFromNames } from './dates';
import { supabase } from './supabase';
import { useAuth } from './auth-context';

const ROLE_LABELS: Record<UserRole, string> = {
  inactive: 'Inactive',
  pledge: 'Pledge',
  active: 'Active',
  leadership: 'Leadership',
  exec: 'Exec',
  admin: 'Admin',
};

function isUserRole(value: string): value is UserRole {
  return (
    value === 'inactive' ||
    value === 'pledge' ||
    value === 'active' ||
    value === 'leadership' ||
    value === 'exec' ||
    value === 'admin'
  );
}

export function formatRole(role: UserRole): string {
  return ROLE_LABELS[role];
}

export function formatRoleTitle(
  role: UserRole,
  roleTitle?: string | null
): string {
  const title = roleTitle?.trim();
  if ((role === 'leadership' || role === 'exec') && title) {
    return title;
  }
  return formatRole(role);
}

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
      const cacheKey = key;
      let cancelled = false;

      async function load() {
        const next = await dedupeFetch(cacheKey, async (): Promise<User> => {
          const query = supabase
            .from('users')
            .select(
              'id, email, first_name, last_name, name, role, role_title, committee, phone, avatar_url, created_at'
            )
            .eq('id', profileId)
            .maybeSingle();

          let { data } = await query;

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
                  phone: null,
                  avatar_url: null,
                  created_at: '',
                };

          setCached(cacheKey, resolved);
          return resolved;
        });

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
    }, [userId, key, emailFallback, nameFallback])
  );

  const firstName = user?.first_name || nameFallback;
  const lastName = user?.last_name ?? '';

  return {
    user,
    loading,
    firstName,
    lastName,
    fullName: displayName(firstName, lastName),
    initials: initialsFromNames(firstName, lastName),
    avatarUrl: user?.avatar_url ?? null,
    role: user?.role ?? 'active',
    isInactive: user?.role === 'inactive',
    isExec: user?.role === 'exec' || user?.role === 'admin',
    isAdmin: user?.role === 'admin',
    canCreateEvents:
      user?.role === 'exec' ||
      user?.role === 'leadership' ||
      user?.role === 'admin',
    canManageTasks:
      user?.role === 'exec' ||
      user?.role === 'leadership' ||
      user?.role === 'admin',
  };
}
