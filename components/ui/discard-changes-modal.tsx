import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, type } from '../../lib/theme';

type DiscardChangesModalProps = {
  visible: boolean;
  onKeep: () => void;
  onDiscard: () => void;
};

export function DiscardChangesModal({
  visible,
  onKeep,
  onDiscard,
}: DiscardChangesModalProps) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onKeep}
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <Pressable onPress={onKeep} style={styles.backdrop} />
        <View style={styles.card}>
          <Text style={styles.heading}>Discard changes?</Text>
          <Text style={styles.body}>
            If you leave now, your edits will not be saved.
          </Text>
          <View style={styles.actions}>
            <Pressable onPress={onKeep} style={styles.keep}>
              <Text style={styles.keepLabel}>Keep editing</Text>
            </Pressable>
            <Pressable onPress={onDiscard} style={styles.discard}>
              <Text style={styles.discardLabel}>Discard</Text>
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
  keep: {
    alignItems: 'center',
    borderColor: colors.borderDefault,
    borderRadius: radii.button,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    paddingVertical: 12,
  },
  keepLabel: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
  discard: {
    alignItems: 'center',
    backgroundColor: colors.destructiveAction,
    borderRadius: radii.button,
    flex: 1,
    paddingVertical: 12,
  },
  discardLabel: {
    color: colors.textOnPurple,
    fontSize: 15,
    fontWeight: '500',
  },
});
