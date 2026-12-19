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
import { completeTask, fetchTaskById, uncompleteTask } from './tasks';

function findSeedTask(taskId: string, userId: string): TaskItem | null {
  const list = getCached<TaskItem[]>(`tasks:${userId}`);
  return list?.find((item) => item.id === taskId) ?? null;
}

export function useTaskDetails(
  taskId: string | undefined,
  userId: string | undefined
) {
  const key = taskId && userId ? `task:${taskId}:${userId}` : null;
  const [task, setTask] = useState<TaskItem | null>(() => {
    if (!taskId || !userId || !key) {
      return null;
    }
    const cached = getCached<TaskItem | null>(key);
    return cached !== undefined ? cached : findSeedTask(taskId, userId);
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(() => {
    if (!taskId || !userId || !key) {
      return false;
    }
    return (
      getCached<TaskItem | null>(key) === undefined &&
      findSeedTask(taskId, userId) === null
    );
  });

  useEffect(() => {
    if (!key) {
      return;
    }
    return subscribeCache(key, () => {
      const next = getCached<TaskItem | null>(key);
      if (next !== undefined) {
        setTask(next);
        setLoading(false);
      }
    });
  }, [key]);

  useFocusEffect(
    useCallback(() => {
      if (!taskId || !userId || !key) {
        setTask(null);
        setError(null);
        setLoading(false);
        return;
      }

      const cached = getCached<TaskItem | null>(key);
      if (cached !== undefined) {
        setTask(cached);
        setLoading(false);
        if (isCacheFresh(key)) {
          return;
        }
      } else {
        const seed = findSeedTask(taskId, userId);
        if (seed) {
          setTask(seed);
          setLoading(false);
        } else {
          setLoading(true);
        }
      }

      const id = taskId;
      const uid = userId;
      const cacheKey = key;
      let cancelled = false;

      async function load() {
        const result = await dedupeFetch(cacheKey, async () => {
          const fetched = await fetchTaskById(id, uid);
          if (!fetched.error) {
            setCached(cacheKey, fetched.data);
          }
          return fetched;
        });

        if (cancelled) {
          return;
        }

        if (
          !result.error ||
          getCached<TaskItem | null>(cacheKey) === undefined
        ) {
          setTask(result.data);
        }
        setError(result.error);
        setLoading(false);
      }

      void load();
      return () => {
        cancelled = true;
      };
    }, [key, taskId, userId])
  );

  const toggleComplete = useCallback(async () => {
    if (!task || !userId || !key) {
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

    const syncCaches = (completion: TaskCompletion | null) => {
      setCached(key, { ...task, completion });
      const listKey = `tasks:${userId}`;
      const list = getCached<TaskItem[]>(listKey);
      if (list) {
        setCached(
          listKey,
          list.map((item) =>
            item.id === task.id ? { ...item, completion } : item
          )
        );
      }
    };

    syncCaches(optimistic);
    setError(null);

    if (previous) {
      const result = await uncompleteTask(task.id, userId);
      if (result.error) {
        syncCaches(previous);
        setError(result.error);
        return;
      }
      syncCaches(null);
      return;
    }

    const result = await completeTask(task.id, userId);
    if (result.error) {
      syncCaches(null);
      setError(result.error);
      return;
    }

    syncCaches(result.data ?? optimistic);
  }, [key, task, userId]);

  return { task, error, loading, toggleComplete };
}
