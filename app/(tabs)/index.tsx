import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Avatar } from '../../components/avatar';
import { BrandHeader } from '../../components/brand-header';
import { NextEventCard } from '../../components/next-event-card';
import { WeekEventRow } from '../../components/week-event-row';
import { useAuth } from '../../lib/auth-context';
import { timeOfDayGreeting } from '../../lib/dates';
import { colors } from '../../lib/theme';
import { useProfile } from '../../lib/use-profile';
import { useUpcomingEvents } from '../../lib/use-upcoming-events';

export default function DashboardScreen() {
  const { session, ready } = useAuth();
  const { firstName, initials, avatarUrl } = useProfile();
  const { nextEvent, weekEvents, error, loading } = useUpcomingEvents();
  const router = useRouter();

  if (!ready || !session) {
    return null;
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <BrandHeader
          overlap
          right={
            <Pressable
              onPress={() => router.push('/profile')}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
            >
              <Avatar imageUri={avatarUrl} initials={initials} />
            </Pressable>
          }
          title={`${timeOfDayGreeting()}, ${firstName}`}
        />
        <NextEventCard
          event={nextEvent}
          onSeeDetails={(eventId) =>
            router.push({
              pathname: '/event/[id]',
              params: { id: eventId },
            })
          }
        />
        <View style={styles.week}>
          <Text style={styles.sectionLabel}>THIS WEEK</Text>
          {loading ? <Text style={styles.muted}>Loading events…</Text> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {!loading && !error && weekEvents.length === 0 ? (
            <Text style={styles.muted}>No other events this week.</Text>
          ) : null}
          {weekEvents.map((event) => (
            <WeekEventRow
              event={event}
              key={event.id}
              onPress={() =>
                router.push({
                  pathname: '/event/[id]',
                  params: { id: event.id },
                })
              }
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    flex: 1,
  },
  content: {
    paddingBottom: 32,
  },
  week: {
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 8,
  },
  muted: {
    color: colors.textMuted,
    fontSize: 14,
    paddingVertical: 8,
  },
  error: {
    color: '#9b1c1c',
    fontSize: 14,
    paddingVertical: 8,
  },
});
