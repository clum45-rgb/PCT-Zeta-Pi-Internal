import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { RsvpStatus } from '../../types';
import { colors, radii, type } from '../../lib/theme';

type RsvpReasonModalProps = {
  status: Extract<RsvpStatus, 'late' | 'not_going'> | null;
  initialReason: string;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (reason: string) => void;
};

export function RsvpReasonModal({
  status,
  initialReason,
  submitting,
  onCancel,
  onSubmit,
}: RsvpReasonModalProps) {
  const [reason, setReason] = useState(initialReason);
  const trimmed = reason.trim();
  const submitDisabled = submitting || !trimmed;

  useEffect(() => {
    if (status) {
      setReason(initialReason);
    }
  }, [initialReason, status]);

  const title =
    status === 'late' ? 'Why will you be late?' : "Why can't you go?";

  return (
    <Modal
      animationType="fade"
      onRequestClose={onCancel}
      transparent
      visible={status !== null}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <Pressable onPress={onCancel} style={styles.backdrop} />
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.helper}>
            This is saved with your RSVP so exec can see why.
          </Text>
          <TextInput
            autoFocus
            multiline
            onChangeText={setReason}
            placeholder="Add a short reason"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            textAlignVertical="top"
            value={reason}
          />
          <View style={styles.actions}>
            <Pressable
              disabled={submitting}
              onPress={onCancel}
              style={styles.cancel}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              disabled={submitDisabled}
              onPress={() => onSubmit(trimmed)}
              style={[
                styles.submit,
                submitDisabled ? styles.submitDisabled : null,
              ]}
            >
              <Text style={styles.submitText}>
                {submitting ? 'Saving…' : 'Submit'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  backdrop: {
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    padding: 16,
    zIndex: 1,
  },
  title: {
    color: colors.textPrimary,
    ...type.cardTitle,
    fontSize: 16,
  },
  helper: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 6,
  },
  input: {
    backgroundColor: colors.surfacePage,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.textPrimary,
    ...type.body,
    minHeight: 96,
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  cancel: {
    alignItems: 'center',
    borderColor: colors.borderDefault,
    borderRadius: radii.button,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    paddingVertical: 12,
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
  submit: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    flex: 1,
    paddingVertical: 12,
  },
  submitDisabled: {
    opacity: 0.45,
  },
  submitText: {
    color: colors.textOnPurple,
    fontSize: 15,
    fontWeight: '500',
  },
});
