import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BrandHeader } from '../../components/brand-header';
import { TimelineEvent } from '../../components/timeline-event';
import { useAuth } from '../../lib/auth-context';
import { colors, spacing, type } from '../../lib/theme';
import { useUpcomingEvents } from '../../lib/use-upcoming-events';

export default function EventsTimelineScreen() {
  const { session, ready } = useAuth();
  const { events, error, loading } = useUpcomingEvents();
  const router = useRouter();

  if (!ready || !session) {
    return null;
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <BrandHeader subtitle="Next 7 days" title="Events" />
      <ScrollView contentContainerStyle={styles.list}>
        {loading ? <Text style={styles.muted}>Loading events…</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!loading && !error && events.length === 0 ? (
          <Text style={styles.muted}>No events in the next 7 days.</Text>
        ) : null}
        {events.map((event, index) => (
          <TimelineEvent
            event={event}
            isLast={index === events.length - 1}
            key={event.id}
            onPress={() =>
              router.push({ pathname: '/event/[id]', params: { id: event.id } })
            }
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfacePage,
    flex: 1,
  },
  list: {
    paddingHorizontal: spacing.screen,
    paddingTop: 20,
    paddingBottom: 32,
  },
  muted: {
    color: colors.textMuted,
    ...type.body,
    paddingVertical: 8,
  },
  error: {
    color: colors.destructiveText,
    ...type.body,
    paddingVertical: 8,
  },
});
