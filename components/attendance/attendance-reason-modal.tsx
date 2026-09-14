import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatShortDate } from '../../lib/dates';
import { colors, radii, type } from '../../lib/theme';

type AttendanceReasonModalProps = {
  title: string;
  eventDate: string;
  reason: string;
  visible: boolean;
  onClose: () => void;
};

export function AttendanceReasonModal({
  title,
  eventDate,
  reason,
  visible,
  onClose,
}: AttendanceReasonModalProps) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <Pressable onPress={onClose} style={styles.backdrop} />
        <View style={styles.card}>
          <Text style={styles.label}>Reason</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.date}>{formatShortDate(eventDate)}</Text>
          <ScrollView
            style={styles.reasonWrap}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.reason}>{reason}</Text>
          </ScrollView>
          <Pressable onPress={onClose} style={styles.close}>
            <Text style={styles.closeLabel}>Close</Text>
          </Pressable>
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
    maxHeight: '70%',
    padding: 16,
    zIndex: 1,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 8,
  },
  title: {
    color: colors.textPrimary,
    ...type.cardTitle,
    fontSize: 16,
  },
  date: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 4,
  },
  reasonWrap: {
    marginTop: 14,
  },
  reason: {
    color: colors.textPrimary,
    ...type.body,
    lineHeight: 21,
  },
  close: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    marginTop: 16,
    paddingVertical: 12,
  },
  closeLabel: {
    color: colors.textOnPurple,
    fontSize: 15,
    fontWeight: '500',
  },
});
