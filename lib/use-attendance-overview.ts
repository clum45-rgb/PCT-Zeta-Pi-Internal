import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { MemberAttendanceSummary } from '../types';
import { fetchAttendanceOverview } from './attendance';
import { displayName } from './dates';
import { supabase } from './supabase';

export type AttendanceFilter = 'all' | 'absences' | 'lates';

export function useAttendanceOverview() {
  const [members, setMembers] = useState<MemberAttendanceSummary[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<AttendanceFilter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      async function load() {
        setLoading(true);
        const result = await fetchAttendanceOverview();
        if (cancelled) {
          return;
        }
        setMembers(result.data);
        setError(result.error);
        setLoading(false);
      }

      load();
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
