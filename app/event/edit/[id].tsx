import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { EventForm } from '../../../components/events';
import { fetchEventById, updateEvent } from '../../../lib/events';
import { goBack } from '../../../lib/go-back';
import { colors, spacing, type } from '../../../lib/theme';
import { useRequireExec } from '../../../lib/use-require-exec';
import type { Event, EventWriteInput } from '../../../types';

export default function EditEventScreen() {
  const { allowed, checking } = useRequireExec(true, ['exec', 'leadership', 'admin']);
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!id) {
        setEvent(null);
        setLoading(false);
        return;
      }

      const eventId = id;
      let cancelled = false;

      async function load() {
        setLoading(true);
        const result = await fetchEventById(eventId);
        if (cancelled) {
          return;
        }
        setEvent(result.data);
        setError(result.error);
        setLoading(false);
      }

      load();
      return () => {
        cancelled = true;
      };
    }, [id])
  );

  if (checking || !allowed) {
    return null;
  }

  if (loading && !event) {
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

  if (!event) {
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
          {error ?? 'Event not found.'}
        </Text>
      </View>
    );
  }

  const eventId = event.id;

  async function handleSubmit(values: EventWriteInput) {
    setSaving(true);
    setError(null);
    const result = await updateEvent(eventId, values);
    setSaving(false);

    if (result.error || !result.data) {
      setError(result.error ?? 'Could not update event.');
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
        actionLabel="Save"
        error={error}
        event={event}
        onCancel={() => goBack('/events')}
        onSubmit={handleSubmit}
        saving={saving}
        title="Edit event"
      />
    </>
  );
}
