import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { NextEventCard, WeekEventRow } from '../../components/events';
import { TaskCard } from '../../components/tasks';
import { Avatar, BrandHeader } from '../../components/ui';
import { useAuth } from '../../lib/auth-context';
import { timeOfDayGreeting } from '../../lib/dates';
import { colors } from '../../lib/theme';
import { useProfile } from '../../lib/use-profile';
import { useTasks } from '../../lib/use-tasks';
import { useUpcomingEvents } from '../../lib/use-upcoming-events';
import { SPLIT_BREAKPOINT, useViewport } from '../../lib/viewport';

export default function DashboardScreen() {
  const { session, ready } = useAuth();
  const { width } = useViewport();
  const mobile = width < SPLIT_BREAKPOINT;
  const { firstName, initials, avatarUrl } = useProfile();
  const { nextEvent, weekEvents, error, loading } = useUpcomingEvents();
  const {
    incomplete: dueTasks,
    error: tasksError,
    loading: tasksLoading,
    toggleComplete,
  } = useTasks(session?.user.id);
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
            mobile ? (
              <Pressable
                onPress={() => router.push('/profile/sheet')}
                accessibilityRole="button"
                accessibilityLabel="Open profile"
              >
                <Avatar imageUri={avatarUrl} initials={initials} size={52} />
              </Pressable>
            ) : undefined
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
          <Text style={styles.sectionLabel}>Coming Up</Text>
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
        <View style={styles.tasks}>
          <Text style={styles.sectionLabel}>TASKS</Text>
          {tasksLoading ? (
            <Text style={styles.muted}>Loading tasks…</Text>
          ) : null}
          {tasksError ? <Text style={styles.error}>{tasksError}</Text> : null}
          {!tasksLoading && !tasksError && dueTasks.length === 0 ? (
            <Text style={styles.muted}>No due tasks.</Text>
          ) : null}
          {dueTasks.map((task) => (
            <View key={task.id} style={styles.taskWrap}>
              <TaskCard
                onPress={(item) =>
                  router.push({
                    pathname: '/task/[id]',
                    params: { id: item.id },
                  })
                }
                onToggle={toggleComplete}
                task={task}
              />
            </View>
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
  tasks: {
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  taskWrap: {
    marginBottom: 10,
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
