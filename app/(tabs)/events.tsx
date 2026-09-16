import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import { TimelineEvent } from '../../components/events';
import { BrandHeader } from '../../components/ui';
import { useAuth } from '../../lib/auth-context';
import { colors, spacing, type } from '../../lib/theme';
import { useProfile } from '../../lib/use-profile';
import { useAllEvents } from '../../lib/use-all-events';

export default function EventsTimelineScreen() {
  const { session, ready } = useAuth();
  const { canCreateEvents } = useProfile();
  const { events, pastEvents, error, loading } = useAllEvents();
  const [range, setRange] = useState<'upcoming' | 'past'>('upcoming');
  const router = useRouter();
  const visible = range === 'upcoming' ? events : pastEvents;
  const emptyLabel =
    range === 'upcoming' ? 'No upcoming events.' : 'No past events.';

  if (!ready || !session) {
    return null;
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <BrandHeader
        right={
          canCreateEvents ? (
            <Pressable
              accessibilityLabel="Add event"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => router.push('/event/new')}
              style={styles.addButton}
            >
              <Feather color={colors.purplePrimary} name="plus" size={22} />
            </Pressable>
          ) : null
        }
        subtitle="See what's next"
        title="Events"
      />
      <View style={styles.toggleWrap}>
        <View style={styles.toggle}>
          <Pressable
            onPress={() => setRange('upcoming')}
            style={[
              styles.segment,
              range === 'upcoming' ? styles.segmentSelected : null,
            ]}
          >
            <Text
              style={[
                styles.segmentLabel,
                range === 'upcoming' ? styles.segmentLabelSelected : null,
              ]}
            >
              Upcoming
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setRange('past')}
            style={[
              styles.segment,
              range === 'past' ? styles.segmentSelected : null,
            ]}
          >
            <Text
              style={[
                styles.segmentLabel,
                range === 'past' ? styles.segmentLabelSelected : null,
              ]}
            >
              Past
            </Text>
          </Pressable>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {loading ? <Text style={styles.muted}>Loading events…</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!loading && !error && visible.length === 0 ? (
          <Text style={styles.muted}>{emptyLabel}</Text>
        ) : null}
        {visible.map((event, index) => (
          <TimelineEvent
            event={event}
            isLast={index === visible.length - 1}
            isNext={range === 'upcoming' && index === 0}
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
  toggleWrap: {
    paddingHorizontal: spacing.screen,
    paddingTop: 16,
  },
  toggle: {
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: 10,
    flexDirection: 'row',
    padding: 3,
  },
  segment: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 10,
  },
  segmentSelected: {
    backgroundColor: colors.purplePrimary,
  },
  segmentLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  segmentLabelSelected: {
    color: colors.textOnPurple,
  },
  list: {
    paddingHorizontal: spacing.screen,
    paddingTop: 16,
    paddingBottom: 32,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.goldAccent,
    borderRadius: 22,
    height: 40,
    justifyContent: 'center',
    width: 40,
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
