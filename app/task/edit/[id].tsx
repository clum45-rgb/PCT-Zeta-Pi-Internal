import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { TaskForm } from '../../../components/tasks';
import { useAuth } from '../../../lib/auth-context';
import { fetchTaskById, updateTask } from '../../../lib/tasks';
import { goBack } from '../../../lib/go-back';
import { colors, spacing, type } from '../../../lib/theme';
import { useRequireExec } from '../../../lib/use-require-exec';
import type { Task, TaskWriteInput } from '../../../types';

export default function EditTaskScreen() {
  const { allowed, checking } = useRequireExec(true, ['exec', 'leadership', 'admin']);
  const { session } = useAuth();
  const userId = session?.user.id;
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!id || !userId) {
        setTask(null);
        setLoading(false);
        return;
      }

      const taskId = id;
      const uid = userId;
      let cancelled = false;

      async function load() {
        setLoading(true);
        const result = await fetchTaskById(taskId, uid);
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
