import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { TaskItem } from '../../types';
import { formatAgendaHeading, type CalendarItem } from '../../lib/calendar';
import { formatTime } from '../../lib/dates';
import { formatDressCode } from '../../lib/dress-code';
import { colors, radii, spacing, type } from '../../lib/theme';
import { TaskCard } from '../tasks/task-card';
import { TagChip } from './tag-chip';

type CalendarAgendaProps = {
  selectedDate: string;
  todayKey: string;
  items: CalendarItem[];
  onPressEvent: (eventId: string) => void;
  onPressTask: (taskId: string) => void;
  onToggleTask: (task: TaskItem) => void;
};

export function CalendarAgenda({
  selectedDate,
  todayKey,
  items,
  onPressEvent,
  onPressTask,
  onToggleTask,
}: CalendarAgendaProps) {
  const isToday = selectedDate === todayKey;
  const eventItems = items.filter((item) => item.kind === 'event');
  const taskItems = items.filter((item) => item.kind === 'task');

  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <Text style={styles.heading}>{formatAgendaHeading(selectedDate)}</Text>
        {isToday ? (
          <View style={styles.todayChip}>
            <Text style={styles.todayChipLabel}>Today</Text>
          </View>
        ) : null}
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyCard}>
          <Feather color={colors.textMuted} name="calendar" size={20} />
          <Text style={styles.emptyText}>Nothing scheduled for this day.</Text>
        </View>
      ) : (
        <View style={styles.sections}>
          {eventItems.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Events</Text>
              <View style={styles.list}>
                {eventItems.map(({ event }) => {
                  const timeLabel = formatTime(event.start_time) ?? 'All day';
                  const attire = formatDressCode(event.dress_code);
                  const isPast = event.event_date < todayKey;

                  return (
                    <Pressable
                      accessibilityRole="button"
                      key={`event-${event.id}`}
                      onPress={() => onPressEvent(event.id)}
                      style={[
                        styles.eventCard,
                        isPast ? styles.eventPast : null,
                      ]}
                    >
                      <View style={styles.eventMetaRow}>
                        <View style={styles.eventDot} />
                        <Text style={styles.eventTime}>{timeLabel}</Text>
                        {isPast ? (
                          <Text style={styles.pastLabel}>Past</Text>
                        ) : null}
                      </View>
                      <Text style={styles.eventTitle}>{event.title}</Text>
                      {event.description ? (
                        <Text numberOfLines={2} style={styles.eventDescription}>
                          {event.description}
                        </Text>
                      ) : null}
                      {attire || event.location ? (
                        <View style={styles.chips}>
                          {attire ? (
                            <TagChip icon="shirt" label={attire} outlined />
                          ) : null}
                          {event.location ? (
                            <TagChip
                              icon="map-pin"
                              label={event.location}
                              outlined
                            />
                          ) : null}
                        </View>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {taskItems.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Tasks</Text>
              <View style={styles.list}>
                {taskItems.map(({ task }) => (
                  <View key={`task-${task.id}`} style={styles.taskCardWrap}>
                    <TaskCard
                      onPress={(item) => onPressTask(item.id)}
                      onToggle={onToggleTask}
                      task={task}
                    />
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 0,
  },
  headingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  heading: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
  todayChip: {
    backgroundColor: 'rgba(46, 32, 101, 0.1)',
    borderRadius: radii.chip,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  todayChipLabel: {
    color: colors.purplePrimary,
    fontSize: 11,
    fontWeight: '500',
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
    paddingHorizontal: spacing.screen,
    paddingVertical: 28,
  },
  emptyText: {
    color: colors.textMuted,
    ...type.body,
    textAlign: 'center',
  },
  sections: {
    gap: 16,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    color: colors.textMuted,
    ...type.sectionLabel,
  },
  list: {
    gap: 10,
  },
  eventCard: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderLeftColor: colors.purplePrimary,
    borderLeftWidth: 3,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.card,
  },
  eventPast: {
    opacity: 0.78,
  },
  eventMetaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
  },
  eventDot: {
    backgroundColor: colors.purplePrimary,
    borderRadius: 4,
    height: 7,
    width: 7,
  },
  eventTime: {
    color: colors.purplePrimary,
    fontSize: 12,
    fontWeight: '500',
  },
  pastLabel: {
    color: colors.textMuted,
    ...type.meta,
    marginLeft: 'auto',
  },
  eventTitle: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  eventDescription: {
    color: colors.textSecondary,
    ...type.body,
    marginTop: 4,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  taskCardWrap: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderLeftColor: colors.goldAccent,
    borderLeftWidth: 3,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});
