import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { RsvpStatus } from '../../types';
import { colors, radii } from '../../lib/theme';

const SEGMENTS: { status: RsvpStatus; label: string }[] = [
  { status: 'going', label: 'Going' },
  { status: 'late', label: 'Late' },
  { status: 'not_going', label: 'Not going' },
];

type RsvpSegmentedControlProps = {
  value: RsvpStatus | null;
  onChange: (status: RsvpStatus) => void;
  disabled?: boolean;
};

export function RsvpSegmentedControl({
  value,
  onChange,
  disabled = false,
}: RsvpSegmentedControlProps) {
  return (
    <View style={styles.track}>
      {SEGMENTS.map((item) => {
        const selected = item.status === value;
        return (
          <Pressable
            disabled={disabled}
            key={item.status}
            onPress={() => onChange(item.status)}
            style={[styles.segment, selected ? styles.segmentSelected : null]}
          >
            <Text
              numberOfLines={1}
              style={[styles.label, selected ? styles.labelSelected : null]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    flexDirection: 'row',
    padding: 3,
  },
  segment: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 4,
    paddingVertical: 10,
  },
  segmentSelected: {
    backgroundColor: colors.purplePrimary,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  labelSelected: {
    color: colors.textOnPurple,
  },
});
