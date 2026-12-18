import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { formatDueDate } from '../../lib/dates';
import { formatAssigneeLabel } from '../../lib/tasks';
import { colors, type } from '../../lib/theme';
import type { TaskItem } from '../../types';

type TaskCardProps = {
  task: TaskItem;
  onToggle?: (task: TaskItem) => void;
  onPress?: (task: TaskItem) => void;
  showComplete?: boolean;
};

export function TaskCard({
  task,
  onToggle,
  onPress,
  showComplete = true,
}: TaskCardProps) {
  const done = !!task.completion;
  const due = formatDueDate(task.due_date);
  const urgent = due.label === 'Overdue' || due.label === 'Due tomorrow';

  return (
    <View style={[styles.card, done ? styles.cardDone : null]}>
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        disabled={!onPress}
        onPress={() => onPress?.(task)}
        style={styles.body}
      >
        <Text
          style={[styles.title, done ? styles.titleDone : null]}
          numberOfLines={1}
        >
          {task.title}
        </Text>
        {task.description ? (
          <Text numberOfLines={1} style={styles.description}>
            {task.description}
          </Text>
        ) : null}
        <Text numberOfLines={1} style={styles.audience}>
          {formatAssigneeLabel(task.assignees)}
        </Text>
        {done ? null : (
          <View style={[styles.badge, urgent ? styles.badgeUrgent : null]}>
            <Text
              style={[
                styles.badgeLabel,
                urgent ? styles.badgeUrgentText : null,
              ]}
            >
              {due.label}
            </Text>
          </View>
        )}
      </Pressable>
      {showComplete ? (
        <Pressable
          accessibilityLabel={done ? 'Mark incomplete' : 'Mark complete'}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: done }}
          hitSlop={8}
          onPress={() => onToggle?.(task)}
          style={[styles.checkbox, done ? styles.checkboxDone : null]}
        >
          {done ? (
            <Feather color={colors.textOnPurple} name="check" size={14} />
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: 12,
    flexDirection: 'row',
    padding: 14,
  },
  cardDone: {
    opacity: 0.55,
  },
  checkbox: {
    alignItems: 'center',
    borderColor: colors.borderDefault,
    borderRadius: 4,
    borderWidth: 1.5,
    height: 20,
    justifyContent: 'center',
    marginTop: 2,
    width: 20,
  },
  checkboxDone: {
    backgroundColor: colors.purplePrimary,
    borderColor: colors.purplePrimary,
  },
  body: {
    flex: 1,
    marginRight: 12,
    minWidth: 0,
  },
  title: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  titleDone: {
    textDecorationLine: 'line-through',
  },
  description: {
    color: colors.textSecondary,
    ...type.body,
    marginTop: 2,
  },
  audience: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 4,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.warningBg,
    borderRadius: 20,
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeUrgent: {
    backgroundColor: colors.destructiveBg,
  },
  badgeLabel: {
    color: colors.warningText,
    fontSize: 12,
    fontWeight: '500',
  },
  badgeUrgentText: {
    color: colors.destructiveText,
  },
});
