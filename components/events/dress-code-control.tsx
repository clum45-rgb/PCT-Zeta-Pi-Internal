import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { DressCode } from '../../types';
import { colors, radii } from '../../lib/theme';

const SEGMENTS: { value: DressCode; label: string }[] = [
  { value: 'Casual', label: 'Casual' },
  { value: 'Business Casual', label: 'Business Casual' },
  { value: 'Business Formal', label: 'Business Formal' },
];

type DressCodeControlProps = {
  value: DressCode | null;
  onChange: (value: DressCode) => void;
  disabled?: boolean;
};

export function DressCodeControl({
  value,
  onChange,
  disabled = false,
}: DressCodeControlProps) {
  return (
    <View style={styles.track}>
      {SEGMENTS.map((item) => {
        const selected = item.value === value;
        return (
          <Pressable
            disabled={disabled}
            key={item.value}
            onPress={() => onChange(item.value)}
            style={[styles.segment, selected ? styles.segmentSelected : null]}
          >
            <Text
              numberOfLines={2}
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
    paddingVertical: 10,
  },
  segmentSelected: {
    backgroundColor: colors.purplePrimary,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '500',
    paddingHorizontal: 2,
    textAlign: 'center',
  },
  labelSelected: {
    color: colors.textOnPurple,
  },
});
