import { useEffect, useState } from 'react';
import type { Event } from '../types';
import { fetchUpcomingEvents } from './events';

export function useUpcomingEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const result = await fetchUpcomingEvents(7);
      if (cancelled) {
        return;
      }
      setEvents(result.data);
      setError(result.error);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const nextEvent = events[0] ?? null;
  const weekEvents = events.slice(1, 4);

  return { events, nextEvent, weekEvents, error, loading };
}
