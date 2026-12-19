import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { AttendanceRecord, MemberAttendanceSummary } from '../types';
import { fetchMemberAttendance, setRsvpExcused } from './attendance';
import {
  dedupeFetch,
  getCached,
  isCacheFresh,
  setCached,
  subscribeCache,
} from './cache';
import { supabase } from './supabase';

type MemberAttendanceData = {
  member: MemberAttendanceSummary | null;
  records: AttendanceRecord[];
};

export function useMemberAttendance(userId: string | undefined) {
  const key = userId ? `attendance:member:${userId}` : null;
  const [member, setMember] = useState<MemberAttendanceSummary | null>(
    () =>
      (key ? getCached<MemberAttendanceData>(key)?.member : undefined) ?? null
  );
  const [records, setRecords] = useState<AttendanceRecord[]>(
    () =>
      (key ? getCached<MemberAttendanceData>(key)?.records : undefined) ?? []
  );
  const [loading, setLoading] = useState(
    () => !!key && getCached<MemberAttendanceData>(key) === undefined
  );
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const savingRef = useRef(false);

  useEffect(() => {
    if (!key) {
      return;
    }
    return subscribeCache(key, () => {
      const next = getCached<MemberAttendanceData>(key);
      if (next) {
        setMember(next.member);
        setRecords(next.records);
        setLoading(false);
      }
    });
  }, [key]);

  const applyResult = useCallback(
    (result: {
      member: MemberAttendanceSummary | null;
      records: AttendanceRecord[];
      error: string | null;
    }) => {
      if (!result.error && key) {
        setCached(key, { member: result.member, records: result.records });
      }
      setMember(result.member);
      setRecords(result.records);
      setError(result.error);
      setLoading(false);
    },
    [key]
  );

  useFocusEffect(
    useCallback(() => {
      if (!userId || !key) {
        setMember(null);
        setRecords([]);
        setLoading(false);
        return;
      }

      const cached = getCached<MemberAttendanceData>(key);
      if (cached) {
        setMember(cached.member);
        setRecords(cached.records);
        setLoading(false);
        if (isCacheFresh(key)) {
          return;
        }
      } else {
        setLoading(true);
      }

      const id = userId;
      const cacheKey = key;
      let cancelled = false;

      async function load() {
        const result = await dedupeFetch(cacheKey, () =>
          fetchMemberAttendance(id)
        );
        if (cancelled) {
          return;
        }
        applyResult(result);
      }

      void load();
      return () => {
        cancelled = true;
      };
    }, [applyResult, key, userId])
  );

  useEffect(() => {
    if (!userId) {
      return;
    }

    const id = userId;
    const channel = supabase
      .channel(`member-attendance-${id}-${crypto.randomUUID()}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rsvps',
          filter: `user_id=eq.${id}`,
        },
        () => {
          if (savingRef.current) {
            return;
          }
          void fetchMemberAttendance(id).then((result) => {
            if (savingRef.current) {
              return;
            }
            applyResult(result);
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [applyResult, userId]);

  async function toggleExcused(recordId: string) {
    const current = records.find((row) => row.id === recordId);
    if (!current || savingId === recordId) {
      return;
    }

    const nextExcused = !current.excused;
    const previousRecords = records;
    const previousMember = member;

    savingRef.current = true;
    setSavingId(recordId);
    setError(null);
    setRecords((rows) =>
      rows.map((row) =>
        row.id === recordId ? { ...row, excused: nextExcused } : row
      )
    );
    setMember((row) => {
      if (!row) {
        return row;
      }
      const lateDelta = current.status === 'late' ? (nextExcused ? -1 : 1) : 0;
      const absentDelta =
        current.status === 'not_going' ? (nextExcused ? -1 : 1) : 0;
      return {
        ...row,
        unexcusedLate: Math.max(0, row.unexcusedLate + lateDelta),
        unexcusedAbsent: Math.max(0, row.unexcusedAbsent + absentDelta),
      };
    });

    const toggleError = await setRsvpExcused(recordId, nextExcused);
    savingRef.current = false;
    setSavingId(null);

    if (toggleError) {
      setRecords(previousRecords);
      setMember(previousMember);
      setError(toggleError);
    }
  }

  return {
    member,
    absences: records.filter((row) => row.status === 'not_going'),
    lates: records.filter((row) => row.status === 'late'),
    loading,
    error,
    savingId,
    toggleExcused,
  };
}
