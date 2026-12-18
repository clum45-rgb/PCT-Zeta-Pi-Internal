import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { TaskCompletion, TaskItem } from '../types';
import { completeTask, fetchTasks, uncompleteTask } from './tasks';

export function useTasks(userId: string | undefined) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!userId) {
        setTasks([]);
        setError(null);
        setLoading(false);
        return;
      }

      const id = userId;
      let cancelled = false;

      async function load() {
        setLoading(true);
        const result = await fetchTasks(id);
        if (cancelled) {
          return;
        }
        setTasks(result.data);
        setError(result.error);
        setLoading(false);
      }

      load();
      return () => {
        cancelled = true;
      };
    }, [userId])
  );

  const toggleComplete = useCallback(
    async (task: TaskItem) => {
      if (!userId) {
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

      setTasks((current) =>
        current.map((item) =>
          item.id === task.id ? { ...item, completion: optimistic } : item
        )
      );
      setError(null);

      if (previous) {
        const result = await uncompleteTask(task.id, userId);
        if (result.error) {
          setTasks((current) =>
            current.map((item) =>
              item.id === task.id ? { ...item, completion: previous } : item
            )
          );
          setError(result.error);
        }
        return;
      }

      const result = await completeTask(task.id, userId);
      if (result.error) {
        setTasks((current) =>
          current.map((item) =>
            item.id === task.id ? { ...item, completion: null } : item
          )
        );
        setError(result.error);
        return;
      }

      if (result.data) {
        setTasks((current) =>
          current.map((item) =>
            item.id === task.id ? { ...item, completion: result.data } : item
          )
        );
      }
    },
    [userId]
  );

  const assigned = tasks.filter((task) =>
    task.assignees.some((person) => person.id === userId)
  );
  const outgoing = tasks.filter((task) => task.created_by === userId);
  const incomplete = assigned.filter((task) => !task.completion);
  const completed = assigned.filter((task) => task.completion);

  return { incomplete, completed, outgoing, error, loading, toggleComplete };
}
