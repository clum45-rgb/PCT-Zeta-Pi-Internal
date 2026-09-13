import type { User as AuthUser } from '@supabase/supabase-js';
import { supabase } from './supabase';

export async function ensureUserProfile(
  user: AuthUser
): Promise<string | null> {
  if (!user.email) {
    return 'Signed-in user has no email.';
  }

  const { error } = await supabase.from('users').upsert(
    {
      id: user.id,
      email: user.email,
      name: user.email.split('@')[0],
      role: 'active',
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );

  return error?.message ?? null;
}
