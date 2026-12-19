import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { TaskForm } from '../../../components/tasks';
import { useAuth } from '../../../lib/auth-context';
import { getCached } from '../../../lib/cache';
import { EVENT_TASK_ROLES } from '../../../lib/roles';
import { fetchTaskById, updateTask } from '../../../lib/tasks';
import { goBack } from '../../../lib/go-back';
import { colors, spacing, type } from '../../../lib/theme';
import { useRequireExec } from '../../../lib/use-require-exec';
import type { Task, TaskItem, TaskWriteInput } from '../../../types';

function cachedTaskFor(
  id: string | undefined,
  userId: string | undefined
): Task | null {
  if (!id || !userId) {
    return null;
  }
  const detail = getCached<TaskItem | null>(`task:${id}:${userId}`);
  if (detail) {
    return detail;
  }
  const list = getCached<TaskItem[]>(`tasks:${userId}`);
  return list?.find((item) => item.id === id) ?? null;
}

export default function EditTaskScreen() {
  const { allowed, checking } = useRequireExec(true, EVENT_TASK_ROLES);
  const { session } = useAuth();
  const userId = session?.user.id;
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(() =>
    cachedTaskFor(id, userId)
  );
  const [loading, setLoading] = useState(
    () => cachedTaskFor(id, userId) === null
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!id || !userId) {
        setTask(null);
        setLoading(false);
        return;
      }

      const cached = cachedTaskFor(id, userId);
      if (cached) {
        setTask(cached);
        setLoading(false);
      } else {
        setLoading(true);
      }

      const taskId = id;
      const uid = userId;
      let cancelled = false;

      async function load() {
        const result = await fetchTaskById(taskId, uid);
        if (cancelled) {
          return;
        }
        if (!result.error || !cachedTaskFor(taskId, uid)) {
          setTask(result.data);
        }
        setError(result.error);
        setLoading(false);
      }

      void load();
      return () => {
        cancelled = true;
      };
    }, [id, userId])
  );

  if (checking || !allowed) {
    return null;
  }

  if (loading && !task) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.surfaceCard }}>
        <StatusBar style="dark" />
        <Text
          style={{
            color: colors.textMuted,
            ...type.body,
            padding: spacing.screen,
          }}
        >
          Loading…
        </Text>
      </View>
    );
  }

  if (!task) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.surfaceCard }}>
        <StatusBar style="dark" />
        <Text
          style={{
            color: colors.textMuted,
            ...type.body,
            padding: spacing.screen,
          }}
        >
          {error ?? 'Task not found.'}
        </Text>
      </View>
    );
  }

  const taskId = task.id;

  async function handleSubmit(values: TaskWriteInput) {
    setSaving(true);
    setError(null);
    const result = await updateTask(taskId, values);
    setSaving(false);

    if (result.error || !result.data) {
      setError(result.error ?? 'Could not update task.');
      return;
    }

    router.replace({ pathname: '/events', params: { tab: 'tasks' } });
  }

  return (
    <>
      <StatusBar style="dark" />
      <TaskForm
        actionLabel="Save"
        error={error}
        onCancel={() =>
          goBack({ pathname: '/events', params: { tab: 'tasks' } })
        }
        onSubmit={handleSubmit}
        saving={saving}
        task={task}
        title="Edit task"
      />
    </>
  );
}
