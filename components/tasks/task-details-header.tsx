import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import type { Task } from '../../types';
import { formatDueDate } from '../../lib/dates';
import { formatAssigneeLabel } from '../../lib/tasks';
import { colors, radii, spacing } from '../../lib/theme';

type TaskDetailsHeaderProps = {
  task: Task;
  canManage?: boolean;
  onBack: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

export function TaskDetailsHeader({
  task,
  canManage = false,
  onBack,
  onEdit,
  onDelete,
}: TaskDetailsHeaderProps) {
  const insets = useSafeAreaInsets();
  const due = formatDueDate(task.due_date);

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 8 }]}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityLabel="Go back"
          hitSlop={8}
          onPress={onBack}
          style={styles.side}
        >
          <Feather color={colors.textOnPurple} name="chevron-left" size={22} />
        </Pressable>
        <Text style={styles.screenLabel}>Task details</Text>
        {canManage ? (
          <View style={styles.actions}>
            <Pressable
              accessibilityLabel="Edit task"
              hitSlop={8}
              onPress={onEdit}
            >
              <Text style={styles.action}>Edit</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Delete task"
              hitSlop={8}
              onPress={onDelete}
            >
              <Text style={styles.delete}>Delete</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.side} />
        )}
      </View>
      <Text style={styles.title}>{task.title}</Text>
      <Text style={styles.meta}>{due.label}</Text>
      <Text style={styles.meta}>{formatAssigneeLabel(task.assignees)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.purplePrimary,
    borderBottomLeftRadius: radii.banner,
    borderBottomRightRadius: radii.banner,
    paddingBottom: 20,
    paddingHorizontal: spacing.screen,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 16,
  },
  side: {
    minWidth: 72,
  },
  screenLabel: {
    color: 'rgba(255,255,255,0.72)',
    flex: 1,
    fontSize: 12,
    fontWeight: '400',
    textAlign: 'center',
  },
  actions: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'flex-end',
    minWidth: 72,
  },
  action: {
    color: colors.textOnPurple,
    fontSize: 15,
    fontWeight: '500',
  },
  delete: {
    color: colors.destructiveAction,
    fontSize: 15,
    fontWeight: '500',
  },
  title: {
    color: colors.textOnPurple,
    fontSize: 18,
    fontWeight: '500',
  },
  meta: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 13,
    fontWeight: '400',
    marginTop: 6,
  },
});
