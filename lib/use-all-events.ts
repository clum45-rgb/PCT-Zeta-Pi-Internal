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
import { fetchAllEvents, fetchPastEvents } from './events';

type AllEventsData = {
  events: Event[];
  pastEvents: Event[];
};

const CACHE_KEY = 'events:all';

export function useAllEvents() {
  const [data, setData] = useState<AllEventsData>(
    () => getCached<AllEventsData>(CACHE_KEY) ?? { events: [], pastEvents: [] }
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(
    () => getCached<AllEventsData>(CACHE_KEY) === undefined
  );

  useEffect(() => {
    return subscribeCache(CACHE_KEY, () => {
      const next = getCached<AllEventsData>(CACHE_KEY);
      if (next) {
        setData(next);
        setLoading(false);
      }
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      const cached = getCached<AllEventsData>(CACHE_KEY);
      if (cached) {
        setData(cached);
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
          const [upcoming, past] = await Promise.all([
            fetchAllEvents(),
            fetchPastEvents(),
          ]);
          const err = upcoming.error ?? past.error;
          const next: AllEventsData = {
            events: upcoming.data,
            pastEvents: past.data,
          };
          if (!err) {
            setCached(CACHE_KEY, next);
          }
          return { next, err };
        });

        if (cancelled) {
          return;
        }

        if (!result.err) {
          setData(result.next);
        } else if (!getCached<AllEventsData>(CACHE_KEY)) {
          setData(result.next);
        }
        setError(result.err);
        setLoading(false);
      }

      void load();
      return () => {
        cancelled = true;
      };
    }, [])
  );

  return {
    events: data.events,
    pastEvents: data.pastEvents,
    error,
    loading,
  };
}
