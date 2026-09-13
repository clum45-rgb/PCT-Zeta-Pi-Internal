import { useEffect, useState } from 'react';
import type { User, UserRole } from '../types';
import { firstNameFrom, initialsFrom } from './dates';
import { supabase } from './supabase';
import { useAuth } from './auth-context';

const ROLE_LABELS: Record<UserRole, string> = {
  active: 'Active',
  leadership: 'Leadership',
  exec: 'Exec',
};

function isUserRole(value: string): value is UserRole {
  return value === 'active' || value === 'leadership' || value === 'exec';
}

export function formatRole(role: UserRole): string {
  return ROLE_LABELS[role];
}

export function useProfile() {
  const { session } = useAuth();
  const emailFallback = session?.user.email ?? '';
  const nameFallback = emailFallback.split('@')[0] || 'Member';

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
      const { data } = await supabase
        .from('users')
        .select('id, email, name, role, committee, created_at')
        .eq('id', profileId)
        .maybeSingle();

      if (cancelled) {
        return;
      }

      if (data && isUserRole(data.role)) {
        setUser({
          id: data.id,
          email: data.email,
          name: data.name,
          role: data.role,
          committee: data.committee,
          created_at: data.created_at,
        });
      } else {
        setUser({
          id: profileId,
          email: emailFallback,
          name: nameFallback,
          role: 'active',
          committee: null,
          created_at: '',
        });
      }

      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [session?.user.id, emailFallback, nameFallback]);

  const displayName = user?.name || nameFallback;

  return {
    user,
    loading,
    firstName: firstNameFrom(displayName),
    initials: initialsFrom(displayName),
  };
}
