import {
  type ComponentRef,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
import { IncompleteTaskCountContext } from '../../lib/use-incomplete-task-count';
import { useProfile } from '../../lib/use-profile';
import { useTasks } from '../../lib/use-tasks';
import type { Event } from '../../types';

const LIST_TOP_PADDING = 16;
const LIST_BOTTOM_PADDING = 92;

function EventsTimeline({
  events,
  pastEvents,
  loading,
  error,
  onEventPress,
}: {
  events: Event[];
  pastEvents: Event[];
  loading: boolean;
  error: string | null;
  onEventPress: (eventId: string) => void;
}) {
  const timeline = useMemo(
    () => [...pastEvents].reverse().concat(events),
    [events, pastEvents]
  );
  const anchorIndex =
    events.length > 0 ? pastEvents.length : Math.max(0, pastEvents.length - 1);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [historyHeight, setHistoryHeight] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [positioned, setPositioned] = useState(false);

  useLayoutEffect(() => {
    if (positioned || loading || timeline.length === 0) {
      return;
    }
    if (anchorIndex > 0) {
      // Wait until the scroll view can reach the anchor without clamping.
      if (
        !scrollRef.current ||
        historyHeight === 0 ||
        viewportHeight === 0 ||
        contentHeight + 1 < historyHeight + viewportHeight
      ) {
        return;
      }
      scrollRef.current.scrollTo({ y: historyHeight, animated: false });
    }
    setPositioned(true);
  }, [
    anchorIndex,
    contentHeight,
    historyHeight,
    loading,
    positioned,
    timeline.length,
    viewportHeight,
  ]);

  function renderEvent(event: Event, index: number) {
    return (
      <TimelineEvent
        event={event}
        isLast={index === timeline.length - 1}
        isNext={index === pastEvents.length}
        key={event.id}
        onPress={() => onEventPress(event.id)}
      />
    );
  }

  const positioning = anchorIndex > 0 && !positioned;

  return (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={styles.list}
      onContentSizeChange={(_width, height) => setContentHeight(height)}
      onLayout={({ nativeEvent }) =>
        setViewportHeight(nativeEvent.layout.height)
      }
      style={positioning ? styles.positioningTimeline : undefined}
    >
      {anchorIndex > 0 ? (
        <View
          onLayout={({ nativeEvent }) =>
            setHistoryHeight(nativeEvent.layout.height)
          }
        >
          {timeline.slice(0, anchorIndex).map(renderEvent)}
        </View>
      ) : null}
      <View
        style={
          anchorIndex > 0
            ? {
                minHeight: Math.max(
                  0,
                  viewportHeight - LIST_TOP_PADDING - LIST_BOTTOM_PADDING
                ),
              }
            : undefined
        }
      >
        {loading ? <Text style={styles.muted}>Loading events…</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!loading && !error && timeline.length === 0 ? (
          <Text style={styles.muted}>No events.</Text>
        ) : null}
        {timeline
          .slice(anchorIndex)
          .map((event, index) => renderEvent(event, anchorIndex + index))}
      </View>
    </ScrollView>
  );
}

export default function EventsScreen() {
  const { session, ready } = useAuth();
  const { canCreateEvents, canManageTasks } = useProfile();
  const { events, pastEvents, error, loading } = useAllEvents();
  const incompleteCount = useContext(IncompleteTaskCountContext);
  const {
    incomplete,
    completed,
    outgoing,
    error: tasksError,
    loading: tasksLoading,
    toggleComplete,
  } = useTasks(session?.user.id);
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const activeTab: 'events' | 'tasks' = tab === 'events' ? 'events' : 'tasks';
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
            accessibilityLabel={
              incompleteCount > 0
                ? `Tasks, ${incompleteCount} incomplete`
                : 'Tasks'
            }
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
            {incompleteCount > 0 ? (
              <Text style={styles.taskBadge}>
                {incompleteCount > 99 ? '99+' : incompleteCount}
              </Text>
            ) : null}
          </Pressable>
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
        </View>
      </View>

      {activeTab === 'events' ? (
        <EventsTimeline
          error={error}
          events={events}
          loading={loading}
          onEventPress={(eventId) =>
            router.push({
              pathname: '/event/[id]',
              params: { id: eventId },
            })
          }
          pastEvents={pastEvents}
        />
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
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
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
  taskBadge: {
    backgroundColor: colors.destructiveAction,
    borderRadius: 9,
    color: colors.textOnPurple,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 16,
    minWidth: 18,
    paddingHorizontal: 4,
    textAlign: 'center',
  },
  list: {
    paddingBottom: LIST_BOTTOM_PADDING,
    paddingHorizontal: spacing.screen,
    paddingTop: LIST_TOP_PADDING,
  },
  positioningTimeline: {
    opacity: 0,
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
