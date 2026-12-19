import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { AttendanceRecord } from '../../types';
import { formatShortDate } from '../../lib/dates';
import { cardShadow, colors, radii, spacing, type } from '../../lib/theme';
import { AttendanceReasonModal } from './attendance-reason-modal';

type AttendanceRecordCardProps = {
  record: AttendanceRecord;
  disabled?: boolean;
  onToggle?: () => void;
};

export function AttendanceRecordCard({
  record,
  disabled = false,
  onToggle,
}: AttendanceRecordCardProps) {
  const [reasonOpen, setReasonOpen] = useState(false);
  const reason = record.reason?.trim() || 'No reason provided';

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text numberOfLines={1} style={styles.title}>
          {record.event_title}
        </Text>
        <Text style={styles.date}>{formatShortDate(record.event_date)}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="View full reason"
        onPress={() => setReasonOpen(true)}
      >
        <Text numberOfLines={1} style={styles.reason}>
          {reason}
        </Text>
      </Pressable>
      <AttendanceReasonModal
        eventDate={record.event_date}
        onClose={() => setReasonOpen(false)}
        reason={reason}
        title={record.event_title}
        visible={reasonOpen}
      />
      <View style={styles.statusRow}>
        <Text style={record.excused ? styles.excused : styles.unexcused}>
          {record.excused ? 'Excused' : 'Unexcused'}
        </Text>
        {onToggle ? (
          <Pressable
            disabled={disabled}
            onPress={onToggle}
            style={[styles.button, disabled ? styles.disabled : null]}
          >
            <Text style={styles.buttonLabel}>
              {record.excused ? 'Mark unexcused' : 'Mark excused'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    ...cardShadow,
    gap: 8,
    marginBottom: 10,
    padding: spacing.card,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  title: {
    color: colors.textPrimary,
    flex: 1,
    ...type.cardTitle,
  },
  date: {
    color: colors.textSecondary,
    ...type.meta,
  },
  reason: {
    color: colors.textSecondary,
    ...type.body,
  },
  statusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  excused: {
    color: colors.textSecondary,
    ...type.meta,
  },
  unexcused: {
    color: colors.destructiveText,
    ...type.meta,
  },
  button: {
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  disabled: {
    opacity: 0.6,
  },
  buttonLabel: {
    color: colors.textOnPurple,
    fontSize: 13,
    fontWeight: '500',
  },
});
