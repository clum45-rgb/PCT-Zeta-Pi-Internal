import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, type } from '../../lib/theme';

type EventDeleteModalProps = {
  title: string;
  heading?: string;
  visible: boolean;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function EventDeleteModal({
  title,
  heading = 'Delete event',
  visible,
  deleting,
  onCancel,
  onConfirm,
}: EventDeleteModalProps) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onCancel}
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <Pressable onPress={onCancel} style={styles.backdrop} />
        <View style={styles.card}>
          <Text style={styles.heading}>{heading}</Text>
          <Text style={styles.body}>
            Delete “{title}”? This cannot be undone.
          </Text>
          <View style={styles.actions}>
            <Pressable
              disabled={deleting}
              onPress={onCancel}
              style={styles.cancel}
            >
              <Text style={styles.cancelLabel}>Cancel</Text>
            </Pressable>
            <Pressable
              disabled={deleting}
              onPress={onConfirm}
              style={[styles.delete, deleting ? styles.disabled : null]}
            >
              <Text style={styles.deleteLabel}>
                {deleting ? 'Deleting…' : 'Delete'}
              </Text>
            </Pressable>
          </View>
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
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    padding: 16,
    zIndex: 1,
  },
  heading: {
    color: colors.textPrimary,
    ...type.cardTitle,
    fontSize: 16,
  },
  body: {
    color: colors.textSecondary,
    ...type.body,
    marginTop: 8,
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
  cancelLabel: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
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
  deleteLabel: {
    color: colors.textOnPurple,
    fontSize: 15,
    fontWeight: '500',
  },
});
