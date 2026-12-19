import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import { TimelineEvent } from '../../components/events';
import { TaskCard } from '../../components/tasks';
import { BrandHeader } from '../../components/ui';
import { useAuth } from '../../lib/auth-context';
import { colors, spacing, type } from '../../lib/theme';
import { useAllEvents } from '../../lib/use-all-events';
import { useProfile } from '../../lib/use-profile';
import { useTasks } from '../../lib/use-tasks';

export default function EventsScreen() {
  const { session, ready } = useAuth();
  const { canCreateEvents, canManageTasks } = useProfile();
  const { events, error, loading } = useAllEvents();
  const {
    incomplete,
    completed,
    outgoing,
    error: tasksError,
    loading: tasksLoading,
    toggleComplete,
  } = useTasks(session?.user.id);
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const activeTab: 'events' | 'tasks' = tab === 'tasks' ? 'tasks' : 'events';
  const [completedOpen, setCompletedOpen] = useState(false);
  const [outgoingOpen, setOutgoingOpen] = useState(false);
  const router = useRouter();

  function openTask(taskId: string) {
    router.push({ pathname: '/task/[id]', params: { id: taskId } });
  }

  function selectTab(next: 'events' | 'tasks') {
    router.setParams({ tab: next });
  }

  if (!ready || !session) {
    return null;
  }

  const fab =
    activeTab === 'events' ? (
      canCreateEvents ? (
        <Pressable
          accessibilityLabel="Add event"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => router.push('/event/new')}
          style={styles.addButton}
        >
          <Feather color={colors.purplePrimary} name="plus" size={18} />
          <Text style={styles.addButtonLabel}>Add event</Text>
        </Pressable>
      ) : null
    ) : canManageTasks ? (
      <Pressable
        accessibilityLabel="Add task"
        accessibilityRole="button"
        hitSlop={8}
        onPress={() => router.push('/task/new')}
        style={styles.addButton}
      >
        <Feather color={colors.purplePrimary} name="plus" size={18} />
        <Text style={styles.addButtonLabel}>Add task</Text>
      </Pressable>
    ) : null;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <BrandHeader
        subtitle={
          activeTab === 'events' ? "See what's next" : 'Get things done'
        }
        title={activeTab === 'events' ? 'Events' : 'Tasks'}
      />
      <View style={styles.toggleWrap}>
        <View style={styles.toggle}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'events' }}
            onPress={() => selectTab('events')}
            style={[
              styles.segment,
              activeTab === 'events' ? styles.segmentSelected : null,
            ]}
          >
            <Text
              style={[
                styles.segmentLabel,
                activeTab === 'events' ? styles.segmentLabelSelected : null,
              ]}
            >
              Events
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'tasks' }}
            onPress={() => selectTab('tasks')}
            style={[
              styles.segment,
              activeTab === 'tasks' ? styles.segmentSelected : null,
            ]}
          >
            <Text
              style={[
                styles.segmentLabel,
                activeTab === 'tasks' ? styles.segmentLabelSelected : null,
              ]}
            >
              Tasks
            </Text>
          </Pressable>
        </View>
      </View>

      {activeTab === 'events' ? (
        <ScrollView contentContainerStyle={styles.list}>
          {loading ? <Text style={styles.muted}>Loading events…</Text> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {!loading && !error && events.length === 0 ? (
            <Text style={styles.muted}>No upcoming events.</Text>
          ) : null}
          {events.map((event, index) => (
            <TimelineEvent
              event={event}
              isLast={index === events.length - 1}
              isNext={index === 0}
              key={event.id}
              onPress={() =>
                router.push({
                  pathname: '/event/[id]',
                  params: { id: event.id },
                })
              }
            />
          ))}
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionLabel}>To Do</Text>
          {tasksLoading ? (
            <Text style={styles.muted}>Loading tasks…</Text>
          ) : null}
          {tasksError ? <Text style={styles.error}>{tasksError}</Text> : null}
          {!tasksLoading && !tasksError && incomplete.length === 0 ? (
            <Text style={styles.muted}>No due tasks.</Text>
          ) : null}
          {incomplete.map((task) => (
            <View key={task.id} style={styles.cardWrap}>
              <TaskCard
                onPress={(item) => openTask(item.id)}
                onToggle={toggleComplete}
                task={task}
              />
            </View>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: completedOpen }}
            onPress={() => setCompletedOpen((open) => !open)}
            style={styles.dropdownHeader}
          >
            <Text style={styles.dropdownLabel}>Completed</Text>
            <Feather
              color={colors.textMuted}
              name={completedOpen ? 'chevron-up' : 'chevron-down'}
              size={16}
            />
          </Pressable>
          {completedOpen ? (
            completed.length === 0 ? (
              <Text style={styles.muted}>None</Text>
            ) : (
              completed.map((task) => (
                <View key={task.id} style={styles.cardWrap}>
                  <TaskCard
                    onPress={(item) => openTask(item.id)}
                    onToggle={toggleComplete}
                    task={task}
                  />
                </View>
              ))
            )
          ) : null}
          {outgoing.length > 0 ? (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: outgoingOpen }}
                onPress={() => setOutgoingOpen((open) => !open)}
                style={styles.dropdownHeader}
              >
                <Text style={styles.dropdownLabel}>Outgoing</Text>
                <Feather
                  color={colors.textMuted}
                  name={outgoingOpen ? 'chevron-up' : 'chevron-down'}
                  size={16}
                />
              </Pressable>
              {outgoingOpen
                ? outgoing.map((task) => (
                    <View key={task.id} style={styles.cardWrap}>
                      <TaskCard
                        onPress={(item) => openTask(item.id)}
                        showComplete={false}
                        task={{ ...task, completion: null }}
                      />
                    </View>
                  ))
                : null}
            </>
          ) : null}
        </ScrollView>
      )}
      {fab}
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
    paddingBottom: 92,
    paddingHorizontal: spacing.screen,
    paddingTop: 16,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.goldAccent,
    borderRadius: 24,
    bottom: 16,
    elevation: 5,
    flexDirection: 'row',
    gap: 6,
    height: 48,
    justifyContent: 'center',
    paddingHorizontal: 16,
    position: 'absolute',
    right: spacing.screen,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },
  addButtonLabel: {
    color: colors.purplePrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  cardWrap: {
    marginBottom: 10,
  },
  sectionLabel: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 10,
    marginTop: 8,
  },
  dropdownHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: 8,
    paddingVertical: 4,
  },
  dropdownLabel: {
    color: colors.textMuted,
    ...type.sectionLabel,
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
