import type { CheckInPayload } from '../types';
import { invalidateCache } from './cache';
import { supabase } from './supabase';

const CHECK_IN_TTL_MS = 2 * 60 * 60 * 1000;

export function buildCheckInPayload(eventId: string, now = Date.now()): string {
  const payload: CheckInPayload = {
    eventId,
    expiresAt: now + CHECK_IN_TTL_MS,
  };
  return JSON.stringify(payload);
}

export function parseCheckInPayload(raw: string): CheckInPayload | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') {
      return null;
    }

    const record = value as Record<string, unknown>;
    if (typeof record.eventId !== 'string' || record.eventId.length === 0) {
      return null;
    }
    if (
      typeof record.expiresAt !== 'number' ||
      !Number.isFinite(record.expiresAt)
    ) {
      return null;
    }

    return { eventId: record.eventId, expiresAt: record.expiresAt };
  } catch {
    return null;
  }
}

export async function submitCheckIn(
  userId: string,
  payload: CheckInPayload,
  openedEventId: string | undefined,
  now = Date.now()
): Promise<string | null> {
  if (openedEventId && payload.eventId !== openedEventId) {
    return 'This code is for a different event.';
  }
  if (payload.expiresAt <= now) {
    return 'This code has expired.';
  }

  const { error } = await supabase.from('attendance').insert({
    event_id: payload.eventId,
    user_id: userId,
  });

  if (!error) {
    invalidateCache('attendance:');
    invalidateCache(`event:${payload.eventId}`);
    return null;
  }
  if (error.code === '23505') {
    return "You're already checked in.";
  }
  return error.message;
}
