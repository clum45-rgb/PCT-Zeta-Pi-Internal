import type { User as AuthUser } from '@supabase/supabase-js';
import type { UserRole } from '../types';
import { invalidateCache } from './cache';
import { isCommittee, type Committee } from './committees';
import { displayName } from './dates';
import { supabase } from './supabase';

export type AdminMember = {
  id: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  role_title: string | null;
  committee: Committee | null;
  avatar_url: string | null;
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

function namesFromRow(row: {
  first_name?: string | null;
  last_name?: string | null;
  name?: string | null;
}) {
  const legacy = row.name?.trim().split(/\s+/) ?? [];
  return {
    first_name: row.first_name?.trim() || legacy[0] || 'Member',
    last_name: row.last_name?.trim() || legacy.slice(1).join(' '),
  };
}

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

  if (!error) {
    invalidateCache(`profile:${userId}`);
    invalidateCache('admin:members');
    invalidateCache('attendance:');
    invalidateCache('event:');
  }
  return error?.message ?? null;
}

export async function setRoleTitle(
  title: string | null
): Promise<{ title: string | null; error: string | null }> {
  const trimmed = title?.trim() || null;
  if (trimmed && trimmed.length > 60) {
    return { title: null, error: 'Role name must be 60 characters or less.' };
  }

  const { data, error } = await supabase.rpc('set_role_title', {
    title: trimmed,
  });

  if (error) {
    return { title: null, error: error.message };
  }

  const saved = typeof data === 'string' ? data.trim() || null : null;
  invalidateCache('profile:');
  invalidateCache('admin:members');
  return { title: saved, error: null };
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
  invalidateCache(`profile:${userId}`);
  invalidateCache(`role:${userId}`);
  invalidateCache('admin:members');
  invalidateCache('attendance:');
  return null;
}

export async function setUserCommittee(
  userId: string,
  committee: Committee | null
): Promise<string | null> {
  const { data, error } = await supabase
    .from('users')
    .update({ committee })
    .eq('id', userId)
    .select('committee')
    .maybeSingle();

  if (error) {
    return error.message;
  }
  const saved = data?.committee ?? null;
  if (saved !== committee) {
    return 'Only an admin can change committees.';
  }
  invalidateCache(`profile:${userId}`);
  invalidateCache('admin:members');
  return null;
}

export async function deleteUser(userId: string): Promise<string | null> {
  const { error } = await supabase.rpc('delete_member', {
    target_id: userId,
  });

  if (error) {
    return error.message;
  }

  invalidateCache('admin:members');
  invalidateCache(`profile:${userId}`);
  invalidateCache(`role:${userId}`);
  invalidateCache('attendance:');
  invalidateCache('event:');
  invalidateCache('tasks:');
  invalidateCache('task:');
  return null;
}

export async function fetchAdminMembers(): Promise<{
  data: AdminMember[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('users')
    .select(
      'id, first_name, last_name, name, role, role_title, committee, avatar_url'
    );

  if (error) {
    return { data: [], error: error.message };
  }

  const members = (data ?? []).map((row) => {
    const names = namesFromRow(row);
    const committee = row.committee?.trim() ?? '';
    const role = String(row.role ?? '');
    return {
      id: String(row.id),
      first_name: names.first_name,
      last_name: names.last_name,
      role: isUserRole(role) ? role : 'active',
      role_title:
        typeof row.role_title === 'string'
          ? row.role_title.trim() || null
          : null,
      committee: isCommittee(committee) ? committee : null,
      avatar_url: row.avatar_url ?? null,
    };
  });

  members.sort((a, b) =>
    displayName(a.first_name, a.last_name).localeCompare(
      displayName(b.first_name, b.last_name)
    )
  );

  return { data: members, error: null };
}
