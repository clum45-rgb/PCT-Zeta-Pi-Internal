import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { EventForm } from '../../../components/events';
import { getCached } from '../../../lib/cache';
import { fetchEventById, updateEvent } from '../../../lib/events';
import { goBack } from '../../../lib/go-back';
import { EVENT_TASK_ROLES } from '../../../lib/roles';
import { colors, spacing, type } from '../../../lib/theme';
import { useRequireExec } from '../../../lib/use-require-exec';
import type { Event, EventWriteInput, RsvpMember } from '../../../types';

function cachedEventFor(id: string | undefined): Event | null {
  if (!id) {
    return null;
  }
  const detail = getCached<{ event: Event | null; rsvps: RsvpMember[] }>(
    `event:${id}`
  );
  if (detail?.event) {
    return detail.event;
  }
  const all = getCached<{ events: Event[]; pastEvents: Event[] }>('events:all');
  return (
    all?.events.find((e) => e.id === id) ??
    all?.pastEvents.find((e) => e.id === id) ??
    null
  );
}

export default function EditEventScreen() {
  const { allowed, checking } = useRequireExec(true, EVENT_TASK_ROLES);
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(() => cachedEventFor(id));
  const [loading, setLoading] = useState(() => cachedEventFor(id) === null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!id) {
        setEvent(null);
        setLoading(false);
        return;
      }

      const cached = cachedEventFor(id);
      if (cached) {
        setEvent(cached);
        setLoading(false);
      } else {
        setLoading(true);
      }

      const eventId = id;
      let cancelled = false;

      async function load() {
        const result = await fetchEventById(eventId);
        if (cancelled) {
          return;
        }
        if (!result.error || !cachedEventFor(eventId)) {
          setEvent(result.data);
        }
        setError(result.error);
        setLoading(false);
      }

      void load();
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
        onCancel={() =>
          goBack({ pathname: '/events', params: { tab: 'events' } })
        }
        onSubmit={handleSubmit}
        saving={saving}
        title="Edit event"
      />
    </>
  );
}
