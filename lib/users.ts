import type { User as AuthUser } from '@supabase/supabase-js';
import type { UserRole } from '../types';
import { displayName } from './dates';
import { supabase } from './supabase';

export async function ensureUserProfile(
  user: AuthUser
): Promise<string | null> {
  if (!user.email) {
    return 'Signed-in user has no email.';
  }

  const firstName = user.email.split('@')[0];
  const { error } = await supabase.from('users').upsert(
    {
      id: user.id,
      email: user.email,
      first_name: firstName,
      last_name: '',
      name: firstName,
      role: 'active',
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );

  if (!error) {
    return null;
  }

  const { error: fallbackError } = await supabase.from('users').upsert(
    {
      id: user.id,
      email: user.email,
      name: firstName,
      role: 'active',
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );

  return fallbackError?.message ?? error.message;
}

export async function updateUserProfile(
  userId: string,
  updates: {
    first_name: string;
    last_name: string;
    phone: string | null;
    avatar_url?: string | null;
  }
): Promise<string | null> {
  const firstName = updates.first_name.trim();
  const lastName = updates.last_name.trim();
  if (!firstName) {
    return 'First name is required.';
  }
  if (!lastName) {
    return 'Last name is required.';
  }

  const payload: Record<string, string | null> = {
    first_name: firstName,
    last_name: lastName,
    name: displayName(firstName, lastName),
    phone: updates.phone?.trim() || null,
  };

  if (updates.avatar_url !== undefined) {
    payload.avatar_url = updates.avatar_url;
  }

  const { error } = await supabase
    .from('users')
    .update(payload)
    .eq('id', userId);

  return error?.message ?? null;
}

export async function setUserRole(
  userId: string,
  role: UserRole
): Promise<string | null> {
  if (role === 'admin') {
    return 'Only the database can change the admin role.';
  }

  const { data: current, error: currentError } = await supabase
    .from('users')
    .select('role')
    .eq('id', userId)
    .maybeSingle();

  if (currentError) {
    return currentError.message;
  }

  if (current?.role === 'admin') {
    return 'Only the database can change the admin role.';
  }

  if (role !== 'exec' && current?.role === 'exec') {
    const { count, error: countError } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'exec');

    if (countError) {
      return countError.message;
    }
    if ((count ?? 0) <= 1) {
      return 'The chapter needs at least one exec.';
    }
  }

  const { data, error } = await supabase
    .from('users')
    .update({ role })
    .eq('id', userId)
    .select('role')
    .maybeSingle();

  if (error) {
    return error.message;
  }
  if (!data || data.role !== role) {
    return 'Only an exec or admin can change roles.';
  }
  return null;
}
