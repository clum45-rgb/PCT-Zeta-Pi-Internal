import type { RsvpMember, RsvpStatus } from '../types';
import { invalidateCache } from './cache';
import { supabase } from './supabase';

function isRsvpStatus(value: string): value is RsvpStatus {
  return value === 'going' || value === 'late' || value === 'not_going';
}

type UserEmbed = {
  first_name?: string | null;
  last_name?: string | null;
  name?: string | null;
  avatar_url?: string | null;
};

function memberFromRow(row: {
  id: string;
  event_id: string;
  user_id: string;
  status: string;
  reason?: string | null;
  excused?: boolean | null;
  updated_at: string;
  users?: UserEmbed | UserEmbed[] | null;
}): RsvpMember | null {
  if (!isRsvpStatus(row.status)) {
    return null;
  }

  const profile = Array.isArray(row.users) ? row.users[0] : row.users;
  const firstName = profile?.first_name?.trim() || '';
  const lastName = profile?.last_name?.trim() || '';
  const legacy = profile?.name?.trim() || '';

  return {
    id: row.id,
    event_id: row.event_id,
    user_id: row.user_id,
    status: row.status,
    reason: row.reason ?? null,
    excused: Boolean(row.excused),
    updated_at: row.updated_at,
    first_name: firstName || legacy.split(/\s+/)[0] || 'Member',
    last_name: lastName || legacy.split(/\s+/).slice(1).join(' '),
    avatar_url: profile?.avatar_url ?? null,
  };
}

export async function fetchEventRsvps(eventId: string): Promise<{
  data: RsvpMember[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('rsvps')
    .select(
      'id, event_id, user_id, status, reason, excused, updated_at, users(first_name, last_name, name, avatar_url)'
    )
    .eq('event_id', eventId)
    .order('updated_at', { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  return {
    data: (data ?? [])
      .map((row) => memberFromRow(row))
      .filter((row): row is RsvpMember => row !== null),
    error: null,
  };
}

export async function upsertEventRsvp(
  eventId: string,
  userId: string,
  status: RsvpStatus,
  reason: string | null = null
): Promise<{ data: RsvpMember | null; error: string | null }> {
  const { data, error } = await supabase
    .from('rsvps')
    .upsert(
      {
        event_id: eventId,
        user_id: userId,
        status,
        reason,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'event_id,user_id' }
    )
    .select(
      'id, event_id, user_id, status, reason, excused, updated_at, users(first_name, last_name, name, avatar_url)'
    )
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message };
  }

  invalidateCache(`event:${eventId}`);
  invalidateCache('attendance:');
  return { data: data ? memberFromRow(data) : null, error: null };
}

export async function deleteEventRsvp(
  eventId: string,
  userId: string
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('rsvps')
    .delete()
    .eq('event_id', eventId)
    .eq('user_id', userId);

  if (!error) {
    invalidateCache(`event:${eventId}`);
    invalidateCache('attendance:');
  }
  return { error: error?.message ?? null };
}
