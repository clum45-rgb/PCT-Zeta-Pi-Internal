import { useState } from 'react';
import { useRouter } from 'expo-router';
import { goBack } from '../../lib/go-back';
import { StatusBar } from 'expo-status-bar';
import { TaskForm } from '../../components/tasks';
import { useAuth } from '../../lib/auth-context';
import { EVENT_TASK_ROLES } from '../../lib/roles';
import { createTask } from '../../lib/tasks';
import { useRequireExec } from '../../lib/use-require-exec';
import type { TaskWriteInput } from '../../types';

export default function NewTaskScreen() {
  const { allowed, checking } = useRequireExec(true, EVENT_TASK_ROLES);
  const { session, ready } = useAuth();
  const userId = session?.user.id;
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (checking || !allowed || !ready || !userId) {
    return null;
  }

  async function handleSubmit(values: TaskWriteInput) {
    if (!userId) {
      return;
    }

    setSaving(true);
    setError(null);
    const result = await createTask({
      ...values,
      created_by: userId,
    });
    setSaving(false);

    if (result.error || !result.data) {
      setError(result.error ?? 'Could not create task.');
      return;
    }

    router.replace({ pathname: '/events', params: { tab: 'tasks' } });
  }

  return (
    <>
      <StatusBar style="dark" />
      <TaskForm
        actionLabel="Create"
        error={error}
        onCancel={() =>
          goBack({ pathname: '/events', params: { tab: 'tasks' } })
        }
        onSubmit={handleSubmit}
        saving={saving}
        title="New task"
      />
    </>
  );
}
