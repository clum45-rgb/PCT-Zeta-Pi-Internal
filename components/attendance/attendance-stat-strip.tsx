import { StyleSheet, Text, View } from 'react-native';
import { cardShadow, colors, radii, spacing, type } from '../../lib/theme';

type AttendanceStatStripProps = {
  absent: number;
  late: number;
};

export function AttendanceStatStrip({
  absent,
  late,
}: AttendanceStatStripProps) {
  return (
    <View>
      <View style={styles.card}>
        <View style={styles.column}>
          <Text style={styles.absentValue}>{absent}</Text>
          <Text style={styles.label}>Absent</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.column}>
          <Text style={styles.lateValue}>{late}</Text>
          <Text style={styles.label}>Late</Text>
        </View>
      </View>
      <Text style={styles.caption}>Counts reflect unexcused only</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    ...cardShadow,
    flexDirection: 'row',
    marginHorizontal: spacing.screen,
    marginTop: -28,
    paddingVertical: 14,
  },
  column: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 12,
  },
  divider: {
    backgroundColor: colors.borderDefault,
    width: StyleSheet.hairlineWidth,
  },
  absentValue: {
    color: colors.destructiveText,
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 4,
  },
  lateValue: {
    color: colors.warningText,
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 4,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
  },
  caption: {
    color: colors.textMuted,
    ...type.meta,
    marginHorizontal: spacing.screen,
    marginTop: 8,
  },
});
