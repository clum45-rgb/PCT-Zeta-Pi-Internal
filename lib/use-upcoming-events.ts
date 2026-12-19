import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { Event } from '../types';
import {
  dedupeFetch,
  getCached,
  isCacheFresh,
  setCached,
  subscribeCache,
} from './cache';
import { fetchUpcomingEvents } from './events';

const CACHE_KEY = 'events:upcoming:7';

export function useUpcomingEvents() {
  const [events, setEvents] = useState<Event[]>(
    () => getCached<Event[]>(CACHE_KEY) ?? []
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(
    () => getCached<Event[]>(CACHE_KEY) === undefined
  );

  useEffect(() => {
    return subscribeCache(CACHE_KEY, () => {
      const next = getCached<Event[]>(CACHE_KEY);
      if (next) {
        setEvents(next);
        setLoading(false);
      }
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      const cached = getCached<Event[]>(CACHE_KEY);
      if (cached) {
        setEvents(cached);
        setLoading(false);
        if (isCacheFresh(CACHE_KEY)) {
          return;
        }
      } else {
        setLoading(true);
      }

      let cancelled = false;

      async function load() {
        const result = await dedupeFetch(CACHE_KEY, async () => {
          const fetched = await fetchUpcomingEvents(7);
          if (!fetched.error) {
            setCached(CACHE_KEY, fetched.data);
          }
          return fetched;
        });

        if (cancelled) {
          return;
        }

        if (!result.error || !getCached<Event[]>(CACHE_KEY)) {
          setEvents(result.data);
        }
        setError(result.error);
        setLoading(false);
      }

      void load();
      return () => {
        cancelled = true;
      };
    }, [])
  );

  const nextEvent = events[0] ?? null;
  const weekEvents = events.slice(1, 4);

  return { events, nextEvent, weekEvents, error, loading };
}
