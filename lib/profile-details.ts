import type { User, UserRole } from '../types';
import { getCached, invalidateCache, setCached } from './cache';
import { canEditRoleTitle } from './roles';
import { supabase } from './supabase';

export const PROFILE_TEXT_FIELDS = [
  { key: 'first_name', label: 'First name', maxLength: 80 },
  { key: 'last_name', label: 'Last name', maxLength: 80 },
  { key: 'role_title', label: 'Role display name', maxLength: 60 },
  { key: 'pledge_class', label: 'Pledge Class', maxLength: 80 },
  { key: 'family_line', label: 'Family Line', maxLength: 80 },
  { key: 'graduation', label: 'Graduation', maxLength: 40 },
  { key: 'hometown', label: 'Hometown', maxLength: 100 },
] as const;

type EditableKey = (typeof PROFILE_TEXT_FIELDS)[number]['key'];
export type ProfileDraft = Record<EditableKey, string>;
type ProfilePatch = Partial<Pick<User, EditableKey | 'avatar_url'>>;

export function makeProfileDraft(user: User): ProfileDraft {
  return {
    first_name: user.first_name.trim(),
    last_name: user.last_name.trim(),
    role_title: user.role_title?.trim() ?? '',
    pledge_class: user.pledge_class?.trim() ?? '',
    family_line: user.family_line?.trim() ?? '',
    graduation: user.graduation?.trim() ?? '',
    hometown: user.hometown?.trim() ?? '',
  };
}

export function getProfileChanges(
  initial: ProfileDraft,
  draft: ProfileDraft,
  role: UserRole
): ProfilePatch {
  const changes: ProfilePatch = {};
  for (const { key } of PROFILE_TEXT_FIELDS) {
    if (key === 'role_title' && !canEditRoleTitle(role)) {
      continue;
    }
    const value = draft[key].trim();
    if (value !== initial[key].trim()) {
      if (key === 'first_name' || key === 'last_name') {
        changes[key] = value;
      } else {
        changes[key] = value || null;
      }
    }
  }
  return changes;
}

export async function saveProfileDetails(
  userId: string,
  changes: ProfilePatch
): Promise<string | null> {
  const { error } = await supabase.rpc('update_my_profile_details', {
    changes,
  });
  if (error) {
    return error.message;
  }

  const key = `profile:${userId}`;
  const profile = getCached<User>(key);
  if (profile) {
    setCached(key, { ...profile, ...changes });
  }
  invalidateCache(key);
  invalidateCache('admin:members');
  invalidateCache('attendance:');
  invalidateCache('event:');
  return null;
}
