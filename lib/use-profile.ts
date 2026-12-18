import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { User, UserRole } from '../types';
import { displayName, initialsFromNames } from './dates';
import { supabase } from './supabase';
import { useAuth } from './auth-context';

const ROLE_LABELS: Record<UserRole, string> = {
  pledge: 'Pledge',
  active: 'Active',
  leadership: 'Leadership',
  exec: 'Exec',
  admin: 'Admin',
};

function isUserRole(value: string): value is UserRole {
  return (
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
  const emailFallback = session?.user.email ?? '';
  const nameFallback = emailFallback.split('@')[0] || 'Member';

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const userId = session?.user.id;

      if (!userId) {
        setUser(null);
        setLoading(false);
        return;
      }

      const profileId = userId;
      let cancelled = false;

      async function load() {
        setLoading(true);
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

        if (cancelled) {
          return;
        }

        if (data && isUserRole(data.role)) {
          const legacy = splitLegacyName(
            data.name,
            data.email ?? emailFallback
          );
          setUser({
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
          });
        } else {
          setUser({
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
          });
        }

        setLoading(false);
      }

      load();
      return () => {
        cancelled = true;
      };
    }, [session?.user.id, emailFallback, nameFallback])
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
