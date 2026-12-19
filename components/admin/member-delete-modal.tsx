import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, type } from '../../lib/theme';

export type DeleteMemberStep = 'warn' | 'confirm';

type MemberDeleteModalProps = {
  name: string;
  step: DeleteMemberStep;
  visible: boolean;
  deleting: boolean;
  onCancel: () => void;
  onContinue: () => void;
  onBack: () => void;
  onConfirm: () => void;
};

export function MemberDeleteModal({
  name,
  step,
  visible,
  deleting,
  onCancel,
  onContinue,
  onBack,
  onConfirm,
}: MemberDeleteModalProps) {
  function handleDismiss() {
    if (!deleting) {
      onCancel();
    }
  }

  return (
    <Modal
      animationType="fade"
      onRequestClose={handleDismiss}
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <Pressable onPress={handleDismiss} style={styles.backdrop} />
        <View style={styles.card}>
          {step === 'warn' ? (
            <>
              <Text style={styles.heading}>Delete member</Text>
              <Text style={styles.body}>Remove “{name}” from the chapter?</Text>
              <Text style={styles.helper}>
                This permanently deletes their account, RSVPs, attendance
                history, and task assignments. Events and tasks they created
                will stay.
              </Text>
              <View style={styles.actions}>
                <Pressable onPress={onCancel} style={styles.secondary}>
                  <Text style={styles.secondaryLabel}>Cancel</Text>
                </Pressable>
                <Pressable onPress={onContinue} style={styles.primary}>
                  <Text style={styles.primaryLabel}>Continue</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.heading}>Are you sure?</Text>
              <Text style={styles.body}>
                Permanently delete “{name}”? This cannot be undone and their
                account will be erased immediately.
              </Text>
              <View style={styles.actions}>
                <Pressable
                  disabled={deleting}
                  onPress={onBack}
                  style={[styles.secondary, deleting ? styles.disabled : null]}
                >
                  <Text style={styles.secondaryLabel}>Go back</Text>
                </Pressable>
                <Pressable
                  disabled={deleting}
                  onPress={onConfirm}
                  style={[styles.delete, deleting ? styles.disabled : null]}
                >
                  <Text style={styles.primaryLabel}>
                    {deleting ? 'Deleting…' : 'Delete member'}
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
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
    alignSelf: 'center',
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    maxWidth: 420,
    padding: 16,
    width: '100%',
    zIndex: 1,
  },
  heading: {
    color: colors.textPrimary,
    ...type.cardTitle,
    fontSize: 16,
  },
  body: {
    color: colors.textPrimary,
    ...type.body,
    marginTop: 8,
  },
  helper: {
    color: colors.textSecondary,
    ...type.meta,
    marginTop: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  secondary: {
    alignItems: 'center',
    borderColor: colors.borderDefault,
    borderRadius: radii.button,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    paddingVertical: 12,
  },
  secondaryLabel: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
  primary: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    flex: 1,
    paddingVertical: 12,
  },
  delete: {
    alignItems: 'center',
    backgroundColor: colors.destructiveAction,
    borderRadius: radii.button,
    flex: 1,
    paddingVertical: 12,
  },
  disabled: {
    opacity: 0.6,
  },
  primaryLabel: {
    color: colors.textOnPurple,
    fontSize: 15,
    fontWeight: '500',
  },
});
