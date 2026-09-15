import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { Event } from '../types';
import { fetchAllEvents, fetchPastEvents } from './events';

export function useAllEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [pastEvents, setPastEvents] = useState<Event[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      async function load() {
        setLoading(true);
        const [upcoming, past] = await Promise.all([
          fetchAllEvents(),
          fetchPastEvents(),
        ]);
        if (cancelled) {
          return;
        }
        setEvents(upcoming.data);
        setPastEvents(past.data);
        setError(upcoming.error ?? past.error);
        setLoading(false);
      }

      load();
      return () => {
        cancelled = true;
      };
    }, [])
  );

  return { events, pastEvents, error, loading };
}
