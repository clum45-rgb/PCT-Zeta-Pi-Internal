import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import { EventDeleteModal } from '../../components/events';
import { TaskDetailsHeader } from '../../components/tasks';
import { useAuth } from '../../lib/auth-context';
import { deleteTask } from '../../lib/tasks';
import { goBack } from '../../lib/go-back';
import { colors, radii, spacing, type } from '../../lib/theme';
import { useProfile } from '../../lib/use-profile';
import { useTaskDetails } from '../../lib/use-task-details';

export default function TaskDetailsScreen() {
  const { session, ready } = useAuth();
  const { canManageTasks } = useProfile();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { task, error, loading, toggleComplete } = useTaskDetails(
    id,
    session?.user.id
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!ready || !session) {
    return null;
  }

  if (loading && !task) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <Text style={styles.state}>Loading…</Text>
      </View>
    );
  }

  if (!task) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <Text style={styles.state}>{error ?? 'Task not found.'}</Text>
      </View>
    );
  }

  const done = !!task.completion;
  const assignedToMe = task.assignees.some(
    (person) => person.id === session.user.id
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TaskDetailsHeader
          canManage={canManageTasks}
          onBack={() =>
            goBack({ pathname: '/events', params: { tab: 'tasks' } })
          }
          onDelete={() => {
            setDeleteError(null);
            setConfirmDelete(true);
          }}
          onEdit={() =>
            router.push({
              pathname: '/task/edit/[id]',
              params: { id: task.id },
            })
          }
          task={task}
        />
        <View style={styles.body}>
          {assignedToMe ? (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              onPress={toggleComplete}
              style={styles.completeRow}
            >
              <View
                style={[styles.checkbox, done ? styles.checkboxDone : null]}
              >
                {done ? (
                  <Feather color={colors.textOnPurple} name="check" size={14} />
                ) : null}
              </View>
              <Text style={styles.completeLabel}>
                {done ? 'Completed' : 'Mark complete'}
              </Text>
            </Pressable>
          ) : null}
          <Text style={styles.sectionLabel}>About</Text>
          <Text style={styles.about}>
            {task.description?.trim() || 'No description yet.'}
          </Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {deleteError ? <Text style={styles.error}>{deleteError}</Text> : null}
        </View>
      </ScrollView>
      <EventDeleteModal
        deleting={deleting}
        heading="Delete task"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setDeleting(true);
          setDeleteError(null);
          const removed = await deleteTask(task.id);
          setDeleting(false);
          if (removed) {
            setDeleteError(removed);
            setConfirmDelete(false);
            return;
          }
          setConfirmDelete(false);
          router.replace({ pathname: '/events', params: { tab: 'tasks' } });
        }}
        title={task.title}
        visible={confirmDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfacePage,
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  body: {
    paddingHorizontal: spacing.screen,
    paddingTop: 16,
  },
  state: {
    color: colors.textMuted,
    ...type.body,
    padding: spacing.screen,
  },
  completeRow: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  checkbox: {
    alignItems: 'center',
    borderColor: colors.borderDefault,
    borderRadius: 4,
    borderWidth: 1.5,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  checkboxDone: {
    backgroundColor: colors.purplePrimary,
    borderColor: colors.purplePrimary,
  },
  completeLabel: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  sectionLabel: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 8,
    marginTop: 8,
  },
  about: {
    color: colors.textPrimary,
    ...type.body,
    marginBottom: 24,
  },
  error: {
    color: colors.destructiveText,
    ...type.meta,
    marginTop: 8,
  },
});
