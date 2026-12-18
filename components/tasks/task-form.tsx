import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { Task, TaskWriteInput } from '../../types';
import { parseEventDate, toEventDateParam } from '../../lib/dates';
import { colors, radii, spacing, type } from '../../lib/theme';
import { EventDateTimeFields, EventFormNav } from '../events';
import { AssigneePicker } from './assignee-picker';

type TaskFormProps = {
  title: string;
  actionLabel: string;
  task?: Task | null;
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (values: TaskWriteInput) => void;
};

export function TaskForm({
  title,
  actionLabel,
  task,
  saving,
  error,
  onCancel,
  onSubmit,
}: TaskFormProps) {
  const [taskTitle, setTaskTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [date, setDate] = useState<Date | null>(
    task ? parseEventDate(task.due_date) : null
  );
  const [assigneeIds, setAssigneeIds] = useState<string[]>(
    task?.assignees.map((person) => person.id) ?? []
  );

  const titleTrimmed = taskTitle.trim();
  const canSubmit =
    !!titleTrimmed && !!date && assigneeIds.length > 0 && !saving;

  function handleSubmit() {
    if (!canSubmit || !date) {
      return;
    }

    onSubmit({
      title: titleTrimmed,
      description: description.trim() || null,
      due_date: toEventDateParam(date),
      assignee_ids: assigneeIds,
    });
  }

  return (
    <View style={styles.screen}>
      <EventFormNav
        actionDisabled={!canSubmit}
        actionLabel={actionLabel}
        onAction={handleSubmit}
        onCancel={onCancel}
        title={title}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.block}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              autoCapitalize="sentences"
              onChangeText={setTaskTitle}
              placeholder="e.g. Submit committee report"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              value={taskTitle}
            />
          </View>
          <View style={styles.block}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              autoCapitalize="sentences"
              multiline
              onChangeText={setDescription}
              placeholder="What should members do?"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.textarea]}
              textAlignVertical="top"
              value={description}
            />
          </View>
          <EventDateTimeFields
            date={date}
            dateLabel="Due date"
            onChangeDate={setDate}
            showTime={false}
          />
          <View style={styles.block}>
            <Text style={styles.label}>Assign to</Text>
            <AssigneePicker
              onChange={setAssigneeIds}
              selectedIds={assigneeIds}
            />
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfaceCard,
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
    paddingHorizontal: spacing.screen,
    paddingTop: 16,
  },
  block: {
    marginBottom: 16,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surfacePage,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.textPrimary,
    ...type.body,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  textarea: {
    minHeight: 88,
  },
  error: {
    color: colors.destructiveText,
    ...type.body,
    marginTop: 12,
  },
});
