import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { MemberAttendanceSummary } from '../types';
import { fetchAttendanceOverview } from './attendance';
import {
  dedupeFetch,
  getCached,
  isCacheFresh,
  setCached,
  subscribeCache,
} from './cache';
import { displayName } from './dates';
import { supabase } from './supabase';

export type AttendanceFilter = 'all' | 'pledges' | 'absences' | 'lates';

const CACHE_KEY = 'attendance:overview';

export function useAttendanceOverview() {
  const [members, setMembers] = useState<MemberAttendanceSummary[]>(
    () => getCached<MemberAttendanceSummary[]>(CACHE_KEY) ?? []
  );
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<AttendanceFilter>('all');
  const [loading, setLoading] = useState(
    () => getCached<MemberAttendanceSummary[]>(CACHE_KEY) === undefined
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return subscribeCache(CACHE_KEY, () => {
      const next = getCached<MemberAttendanceSummary[]>(CACHE_KEY);
      if (next) {
        setMembers(next);
        setLoading(false);
      }
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      const cached = getCached<MemberAttendanceSummary[]>(CACHE_KEY);
      if (cached) {
        setMembers(cached);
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
          const fetched = await fetchAttendanceOverview();
          if (!fetched.error) {
            setCached(CACHE_KEY, fetched.data);
          }
          return fetched;
        });
        if (cancelled) {
          return;
        }
        if (!result.error || !getCached<MemberAttendanceSummary[]>(CACHE_KEY)) {
          setMembers(result.data);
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

  useEffect(() => {
    const channel = supabase
      .channel(`attendance-overview-${crypto.randomUUID()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'rsvps' },
        () => {
          void fetchAttendanceOverview().then((result) => {
            if (!result.error) {
              setCached(CACHE_KEY, result.data);
            }
            setMembers(result.data);
            setError(result.error);
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return members.filter((member) => {
      if (filter === 'pledges' && member.role !== 'pledge') {
        return false;
      }
      if (filter === 'absences' && !member.hasAbsent) {
        return false;
      }
      if (filter === 'lates' && !member.hasLate) {
        return false;
      }
      if (!needle) {
        return true;
      }
      return displayName(member.first_name, member.last_name)
        .toLowerCase()
        .includes(needle);
    });
  }, [filter, members, query]);

  return {
    members: visible,
    query,
    setQuery,
    filter,
    setFilter,
    loading,
    error,
  };
}
