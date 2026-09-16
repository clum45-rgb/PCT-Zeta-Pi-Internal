import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { TaskCompletion, TaskItem } from '../types';
import { completeTask, fetchTaskById, uncompleteTask } from './tasks';

export function useTaskDetails(
  taskId: string | undefined,
  userId: string | undefined
) {
  const [task, setTask] = useState<TaskItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!taskId || !userId) {
        setTask(null);
        setError(null);
        setLoading(false);
        return;
      }

      const id = taskId;
      const uid = userId;
      let cancelled = false;

      async function load() {
        setLoading(true);
        const result = await fetchTaskById(id, uid);
        if (cancelled) {
          return;
        }
        setTask(result.data);
        setError(result.error);
        setLoading(false);
      }

      load();
      return () => {
        cancelled = true;
      };
    }, [taskId, userId])
  );

  const toggleComplete = useCallback(async () => {
    if (!task || !userId) {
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

    setTask({ ...task, completion: optimistic });
    setError(null);

    if (previous) {
      const result = await uncompleteTask(task.id, userId);
      if (result.error) {
        setTask({ ...task, completion: previous });
        setError(result.error);
      }
      return;
    }

    const result = await completeTask(task.id, userId);
    if (result.error) {
      setTask({ ...task, completion: null });
      setError(result.error);
      return;
    }

    if (result.data) {
      setTask({ ...task, completion: result.data });
    }
  }, [task, userId]);

  return { task, error, loading, toggleComplete };
}
