import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { Event, RsvpMember, RsvpStatus } from '../types';
import { useAuth } from './auth-context';
import { fetchEventById } from './events';
import { deleteEventRsvp, fetchEventRsvps, upsertEventRsvp } from './rsvps';
import { useProfile } from './use-profile';

function sortMembers(members: RsvpMember[]): RsvpMember[] {
  return [...members].sort((a, b) => {
    const last = a.last_name.localeCompare(b.last_name);
    if (last !== 0) {
      return last;
    }
    return a.first_name.localeCompare(b.first_name);
  });
}

export function useEventDetails(eventId: string | undefined) {
  const { session } = useAuth();
  const { firstName, lastName, avatarUrl } = useProfile();
  const userId = session?.user.id;

  const [event, setEvent] = useState<Event | null>(null);
  const [rsvps, setRsvps] = useState<RsvpMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!eventId) {
        setEvent(null);
        setRsvps([]);
        setLoading(false);
        return;
      }

      const id = eventId;
      let cancelled = false;

      async function load() {
        setLoading(true);
        const [eventResult, rsvpResult] = await Promise.all([
          fetchEventById(id),
          fetchEventRsvps(id),
        ]);

        if (cancelled) {
          return;
        }

        setEvent(eventResult.data);
        setRsvps(sortMembers(rsvpResult.data));
        setError(eventResult.error ?? rsvpResult.error);
        setLoading(false);
      }

      load();
      return () => {
        cancelled = true;
      };
    }, [eventId])
  );

  const ownRsvp = rsvps.find((row) => row.user_id === userId) ?? null;

  async function setStatus(
    status: RsvpStatus,
    reason: string | null = null
  ): Promise<boolean> {
    if (!eventId || !userId || saving) {
      return false;
    }

    const nextReason = status === 'going' ? null : reason?.trim() || null;
    if (status !== 'going' && !nextReason) {
      setError('A reason is required.');
      return false;
    }

    if (ownRsvp?.status === status && (ownRsvp.reason ?? null) === nextReason) {
      return true;
    }

    const previous = rsvps;
    setSaving(true);
    setError(null);
    setRsvps((current) => {
      const next = current.filter((row) => row.user_id !== userId);
      next.push({
        id: ownRsvp?.id ?? `local-${userId}`,
        event_id: eventId,
        user_id: userId,
        status,
        reason: nextReason,
        excused:
          status === ownRsvp?.status ? (ownRsvp?.excused ?? false) : false,
        updated_at: new Date().toISOString(),
        first_name: ownRsvp?.first_name || firstName,
        last_name: ownRsvp?.last_name || lastName,
        avatar_url: ownRsvp?.avatar_url ?? avatarUrl,
      });
      return sortMembers(next);
    });

    const result = await upsertEventRsvp(eventId, userId, status, nextReason);
    setSaving(false);

    if (result.error) {
      setRsvps(previous);
      setError(result.error);
      return false;
    }

    if (result.data) {
      setRsvps((current) =>
        sortMembers([
          ...current.filter((row) => row.user_id !== userId),
          result.data as RsvpMember,
        ])
      );
    }

    return true;
  }

  async function clearStatus(): Promise<boolean> {
    if (!eventId || !userId || saving || !ownRsvp) {
      return false;
    }

    const previous = rsvps;
    setSaving(true);
    setError(null);
    setRsvps((current) => current.filter((row) => row.user_id !== userId));

    const result = await deleteEventRsvp(eventId, userId);
    setSaving(false);

    if (result.error) {
      setRsvps(previous);
      setError(result.error);
      return false;
    }

    return true;
  }

  return {
    event,
    rsvps,
    ownStatus: ownRsvp?.status ?? null,
    ownReason: ownRsvp?.reason ?? null,
    loading,
    error,
    saving,
    setStatus,
    clearStatus,
  };
}
