import { StyleSheet, Text, View } from 'react-native';
import type { AttendanceRecord } from '../../types';
import { colors, type } from '../../lib/theme';
import { AttendanceRecordCard } from './attendance-record-card';

type AttendanceSectionProps = {
  title: string;
  accent: 'absent' | 'late';
  records: AttendanceRecord[];
  savingId?: string | null;
  onToggle?: (recordId: string) => void;
};

export function AttendanceSection({
  title,
  accent,
  records,
  savingId,
  onToggle,
}: AttendanceSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View
          style={[
            styles.dot,
            accent === 'absent' ? styles.absentDot : styles.lateDot,
          ]}
        />
        <Text style={styles.label}>{title}</Text>
      </View>
      {records.length === 0 ? (
        <Text style={styles.empty}>None this quarter.</Text>
      ) : (
        records.map((record) => (
          <AttendanceRecordCard
            disabled={savingId === record.id}
            key={record.id}
            onToggle={onToggle ? () => onToggle(record.id) : undefined}
            record={record}
          />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 20,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  dot: {
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  absentDot: {
    backgroundColor: colors.destructiveText,
  },
  lateDot: {
    backgroundColor: colors.warningText,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
  },
  empty: {
    color: colors.textMuted,
    ...type.body,
    paddingVertical: 4,
  },
});
