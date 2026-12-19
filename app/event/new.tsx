import { useState } from 'react';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { EventForm } from '../../components/events';
import { useAuth } from '../../lib/auth-context';
import { createEvent } from '../../lib/events';
import { goBack } from '../../lib/go-back';
import { EVENT_TASK_ROLES } from '../../lib/roles';
import { useRequireExec } from '../../lib/use-require-exec';
import type { EventWriteInput } from '../../types';

export default function NewEventScreen() {
  const { allowed, checking } = useRequireExec(true, EVENT_TASK_ROLES);
  const { session, ready } = useAuth();
  const userId = session?.user.id;
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (checking || !allowed || !ready || !userId) {
    return null;
  }

  async function handleSubmit(values: EventWriteInput) {
    if (!userId) {
      return;
    }

    setSaving(true);
    setError(null);
    const result = await createEvent({
      ...values,
      created_by: userId,
    });
    setSaving(false);

    if (result.error || !result.data) {
      setError(result.error ?? 'Could not create event.');
      return;
    }

    router.replace({
      pathname: '/event/[id]',
      params: { id: result.data.id },
    });
  }

  return (
    <>
      <StatusBar style="dark" />
      <EventForm
        actionLabel="Create"
        error={error}
        onCancel={() =>
          goBack({ pathname: '/events', params: { tab: 'events' } })
        }
        onSubmit={handleSubmit}
        saving={saving}
        title="New event"
      />
    </>
  );
}
