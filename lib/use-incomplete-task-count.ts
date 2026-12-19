import { createContext, useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  fetchIncompleteTaskCount,
  subscribeIncompleteTasks,
} from './incomplete-task-count';
import { supabase } from './supabase';

export const IncompleteTaskCountContext = createContext(0);

export function useIncompleteTaskCount(userId: string | undefined) {
  const [count, setCount] = useState(0);

  const reload = useCallback(async () => {
    if (!userId) {
      setCount(0);
      return;
    }
    setCount(await fetchIncompleteTaskCount(userId));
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
      .channel(`incomplete-tasks-${userId}-${crypto.randomUUID()}`)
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
