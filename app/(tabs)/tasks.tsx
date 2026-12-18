import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import { TaskCard } from '../../components/tasks';
import { BrandHeader } from '../../components/ui';
import { useAuth } from '../../lib/auth-context';
import { colors, spacing, type } from '../../lib/theme';
import { useProfile } from '../../lib/use-profile';
import { useTasks } from '../../lib/use-tasks';

export default function TasksScreen() {
  const { session, ready } = useAuth();
  const { canManageTasks } = useProfile();
  const { incomplete, completed, outgoing, error, loading, toggleComplete } =
    useTasks(session?.user.id);
  const router = useRouter();
  const [completedOpen, setCompletedOpen] = useState(false);
  const [outgoingOpen, setOutgoingOpen] = useState(false);

  function openTask(taskId: string) {
    router.push({ pathname: '/task/[id]', params: { id: taskId } });
  }

  if (!ready || !session) {
    return null;
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <BrandHeader
        right={
          canManageTasks ? (
            <Pressable
              accessibilityLabel="Add task"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => router.push('/task/new')}
              style={styles.addButton}
            >
              <Feather color={colors.purplePrimary} name="plus" size={22} />
            </Pressable>
          ) : null
        }
        subtitle="Get things done"
        title="Tasks"
      />
      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>To Do</Text>
        {loading ? <Text style={styles.muted}>Loading tasks…</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!loading && !error && incomplete.length === 0 ? (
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
