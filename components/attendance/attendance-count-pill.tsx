import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../../lib/theme';

type AttendanceCountPillProps = {
  count: number;
  kind: 'late' | 'absent';
};

export function AttendanceCountPill({ count, kind }: AttendanceCountPillProps) {
  const flagged = count > 0;
  const label = kind === 'late' ? `${count} late` : `${count} absent`;

  return (
    <View
      style={[
        styles.pill,
        flagged && kind === 'late' ? styles.late : null,
        flagged && kind === 'absent' ? styles.absent : null,
        !flagged ? styles.muted : null,
      ]}
    >
      <Text
        style={[
          styles.label,
          flagged && kind === 'late' ? styles.lateText : null,
          flagged && kind === 'absent' ? styles.absentText : null,
          !flagged ? styles.mutedText : null,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: radii.chip,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  late: {
    backgroundColor: colors.warningBg,
  },
  absent: {
    backgroundColor: colors.destructiveBg,
  },
  muted: {
    backgroundColor: colors.surfaceCardAlt,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
  },
  lateText: {
    color: colors.warningText,
  },
  absentText: {
    color: colors.destructiveText,
  },
  mutedText: {
    color: colors.textMuted,
  },
});
