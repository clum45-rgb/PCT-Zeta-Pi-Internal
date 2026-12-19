import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { startOfToday } from './dates';
import { subscribeIncompleteTasks } from './incomplete-task-count';
import { supabase } from './supabase';

async function fetchTodayCalendarCount(userId: string): Promise<number> {
  const today = startOfToday();
  const [eventsResult, assigneesResult] = await Promise.all([
    supabase
      .from('events')
      .select('id', { count: 'exact', head: true })
      .eq('event_date', today),
    supabase
      .from('task_assignees')
      .select('task_id')
      .eq('user_id', userId)
      .eq('completed', false),
  ]);

  const eventCount = eventsResult.error ? 0 : (eventsResult.count ?? 0);
  if (assigneesResult.error || !assigneesResult.data?.length) {
    return eventCount;
  }

  const { count: taskCount, error: taskError } = await supabase
    .from('tasks')
    .select('id', { count: 'exact', head: true })
    .in(
      'id',
      assigneesResult.data.map((row) => row.task_id)
    )
    .eq('due_date', today);

  return eventCount + (taskError ? 0 : (taskCount ?? 0));
}

export function useTodayCalendarCount(userId: string | undefined) {
  const [count, setCount] = useState(0);

  const reload = useCallback(async () => {
    if (!userId) {
      setCount(0);
      return;
    }
    setCount(await fetchTodayCalendarCount(userId));
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload])
  );

  useEffect(() => {
    return subscribeIncompleteTasks(() => {
      void reload();
    });
  }, [reload]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const channel = supabase
      .channel(`today-calendar-${userId}-${crypto.randomUUID()}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'task_assignees',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          void reload();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [reload, userId]);

  return count;
}
