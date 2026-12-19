import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { Event, RsvpMember, RsvpStatus } from '../types';
import { useAuth } from './auth-context';
import {
  dedupeFetch,
  getCached,
  isCacheFresh,
  setCached,
  subscribeCache,
} from './cache';
import { fetchEventById } from './events';
import { deleteEventRsvp, fetchEventRsvps, upsertEventRsvp } from './rsvps';
import { useProfile } from './use-profile';

type EventDetailsData = {
  event: Event | null;
  rsvps: RsvpMember[];
};

function findSeedEvent(eventId: string): Event | null {
  const all = getCached<{ events: Event[]; pastEvents: Event[] }>('events:all');
  const fromAll =
    all?.events.find((e) => e.id === eventId) ??
    all?.pastEvents.find((e) => e.id === eventId);
  if (fromAll) {
    return fromAll;
  }
  const upcoming = getCached<Event[]>('events:upcoming:7');
  return upcoming?.find((e) => e.id === eventId) ?? null;
}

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
  const key = eventId ? `event:${eventId}` : null;

  const [event, setEvent] = useState<Event | null>(() => {
    if (!eventId || !key) {
      return null;
    }
    const cached = getCached<EventDetailsData>(key);
    return cached ? cached.event : findSeedEvent(eventId);
  });
  const [rsvps, setRsvps] = useState<RsvpMember[]>(
    () => (key ? getCached<EventDetailsData>(key)?.rsvps : undefined) ?? []
  );
  const [loading, setLoading] = useState(() => {
    if (!eventId || !key) {
      return false;
    }
    return (
      getCached<EventDetailsData>(key) === undefined &&
      findSeedEvent(eventId) === null
    );
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!key) {
      return;
    }
    return subscribeCache(key, () => {
      const next = getCached<EventDetailsData>(key);
      if (next) {
        setEvent(next.event);
        setRsvps(next.rsvps);
        setLoading(false);
      }
    });
  }, [key]);

  useFocusEffect(
    useCallback(() => {
      if (!eventId || !key) {
        setEvent(null);
        setRsvps([]);
        setLoading(false);
        return;
      }

      const cached = getCached<EventDetailsData>(key);
      if (cached) {
        setEvent(cached.event);
        setRsvps(cached.rsvps);
        setLoading(false);
        if (isCacheFresh(key)) {
          return;
        }
      } else {
        const seed = findSeedEvent(eventId);
        if (seed) {
          setEvent(seed);
          setLoading(false);
        } else {
          setLoading(true);
        }
      }

      const id = eventId;
      const cacheKey = key;
      let cancelled = false;

      async function load() {
        const result = await dedupeFetch(cacheKey, async () => {
          const [eventResult, rsvpResult] = await Promise.all([
            fetchEventById(id),
            fetchEventRsvps(id),
          ]);
          const err = eventResult.error ?? rsvpResult.error;
          const next: EventDetailsData = {
            event: eventResult.data,
            rsvps: sortMembers(rsvpResult.data),
          };
          if (!err) {
            setCached(cacheKey, next);
          }
          return { next, err };
        });

        if (cancelled) {
          return;
        }

        if (!result.err || !getCached<EventDetailsData>(cacheKey)) {
          setEvent(result.next.event);
          setRsvps(result.next.rsvps);
        }
        setError(result.err);
        setLoading(false);
      }

      void load();
      return () => {
        cancelled = true;
      };
    }, [eventId, key])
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
      const confirmed = sortMembers([
        ...previous.filter((row) => row.user_id !== userId),
        result.data as RsvpMember,
      ]);
      setRsvps(confirmed);
      if (key) {
        setCached(key, { event, rsvps: confirmed });
      }
    }

    return true;
  }

  async function clearStatus(): Promise<boolean> {
    if (!eventId || !userId || saving || !ownRsvp) {
      return false;
    }

    const previous = rsvps;
    const nextRsvps = rsvps.filter((row) => row.user_id !== userId);
    setSaving(true);
    setError(null);
    setRsvps(nextRsvps);

    const result = await deleteEventRsvp(eventId, userId);
    setSaving(false);

    if (result.error) {
      setRsvps(previous);
      setError(result.error);
      return false;
    }

    if (key) {
      setCached(key, { event, rsvps: nextRsvps });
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
