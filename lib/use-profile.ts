import { useEffect, useState } from 'react';
import { firstNameFrom, initialsFrom } from './dates';
import { supabase } from './supabase';
import { useAuth } from './auth-context';

export function useProfile() {
  const { session } = useAuth();
  const [displayName, setDisplayName] = useState('Member');

  useEffect(() => {
    const userId = session?.user.id;
    const emailName = session?.user.email?.split('@')[0] ?? 'Member';

    if (!userId) {
      setDisplayName('Member');
      return;
    }

    let cancelled = false;

    async function load() {
      const { data } = await supabase
        .from('users')
        .select('name')
        .eq('id', userId)
        .maybeSingle();

      if (cancelled) {
        return;
      }

      setDisplayName(data?.name || emailName);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [session?.user.id, session?.user.email]);

  return {
    firstName: firstNameFrom(displayName),
    initials: initialsFrom(displayName),
  };
}
