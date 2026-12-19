import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import type { AttendanceFilter } from '../../lib/use-attendance-overview';
import { colors, radii } from '../../lib/theme';

const FILTERS: { id: AttendanceFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pledges', label: 'Pledges' },
  { id: 'absences', label: 'Has absences' },
  { id: 'lates', label: 'Has lates' },
];

type AttendanceFilterChipsProps = {
  value: AttendanceFilter;
  onChange: (value: AttendanceFilter) => void;
  showPledgeFilter: boolean;
};

export function AttendanceFilterChips({
  value,
  onChange,
  showPledgeFilter,
}: AttendanceFilterChipsProps) {
  return (
    <ScrollView
      contentContainerStyle={styles.row}
      horizontal
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}
    >
      {FILTERS.map((filter) => {
        if (filter.id === 'pledges' && !showPledgeFilter) {
          return null;
        }
        const selected = filter.id === value;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected }}
            key={filter.id}
            onPress={() => onChange(filter.id)}
            style={[styles.chip, selected ? styles.selected : null]}
          >
            <Text
              style={[styles.label, selected ? styles.selectedLabel : null]}
            >
              {filter.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.chip,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  selected: {
    backgroundColor: colors.purplePrimary,
    borderColor: colors.purplePrimary,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  selectedLabel: {
    color: colors.textOnPurple,
  },
});
