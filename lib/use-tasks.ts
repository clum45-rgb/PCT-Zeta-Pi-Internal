import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { TaskCompletion, TaskItem } from '../types';
import {
  dedupeFetch,
  getCached,
  isCacheFresh,
  setCached,
  subscribeCache,
} from './cache';
import { completeTask, fetchTasks, uncompleteTask } from './tasks';

function tasksKey(userId: string) {
  return `tasks:${userId}`;
}

export function useTasks(userId: string | undefined) {
  const key = userId ? tasksKey(userId) : null;
  const [tasks, setTasks] = useState<TaskItem[]>(
    () => (key ? getCached<TaskItem[]>(key) : undefined) ?? []
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(
    () => !!key && getCached<TaskItem[]>(key) === undefined
  );

  useEffect(() => {
    if (!key) {
      return;
    }
    return subscribeCache(key, () => {
      const next = getCached<TaskItem[]>(key);
      if (next) {
        setTasks(next);
        setLoading(false);
      }
    });
  }, [key]);

  useFocusEffect(
    useCallback(() => {
      if (!userId || !key) {
        setTasks([]);
        setError(null);
        setLoading(false);
        return;
      }

      const cached = getCached<TaskItem[]>(key);
      if (cached) {
        setTasks(cached);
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
        const result = await dedupeFetch(cacheKey, async () => {
          const fetched = await fetchTasks(id);
          if (!fetched.error) {
            setCached(cacheKey, fetched.data);
          }
          return fetched;
        });

        if (cancelled) {
          return;
        }

        if (!result.error || !getCached<TaskItem[]>(cacheKey)) {
          setTasks(result.data);
        }
        setError(result.error);
        setLoading(false);
      }

      void load();
      return () => {
        cancelled = true;
      };
    }, [key, userId])
  );

  const toggleComplete = useCallback(
    async (task: TaskItem) => {
      if (!userId || !key) {
        return;
      }

      const previous = task.completion;
      const optimistic: TaskCompletion | null = previous
        ? null
        : {
            id: `local-${task.id}`,
            task_id: task.id,
            user_id: userId,
            completed_at: new Date().toISOString(),
          };

      const applyCompletion = (completion: TaskCompletion | null) => {
        const base = getCached<TaskItem[]>(key) ?? tasks;
        const next = base.map((item) =>
          item.id === task.id ? { ...item, completion } : item
        );
        setCached(key, next);
      };

      applyCompletion(optimistic);
      setError(null);

      if (previous) {
        const result = await uncompleteTask(task.id, userId);
        if (result.error) {
          applyCompletion(previous);
          setError(result.error);
          return;
        }
        applyCompletion(null);
        return;
      }

      const result = await completeTask(task.id, userId);
      if (result.error) {
        applyCompletion(null);
        setError(result.error);
        return;
      }

      applyCompletion(result.data ?? optimistic);
    },
    [key, tasks, userId]
  );

  const assigned = tasks.filter((task) =>
    task.assignees.some((person) => person.id === userId)
  );
  const outgoing = tasks.filter((task) => task.created_by === userId);
  const incomplete = assigned.filter((task) => !task.completion);
  const completed = assigned.filter((task) => task.completion);

  return { incomplete, completed, outgoing, error, loading, toggleComplete };
}
