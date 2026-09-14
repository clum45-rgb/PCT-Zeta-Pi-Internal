import { StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, radii } from '../../lib/theme';

type TagChipProps = {
  label: string;
  icon: 'shirt' | 'map-pin';
  outlined?: boolean;
};

export function TagChip({ label, icon, outlined = false }: TagChipProps) {
  const color = colors.textSecondary;

  return (
    <View style={[styles.chip, outlined ? styles.outlined : styles.filled]}>
      {icon === 'shirt' ? (
        <Ionicons color={color} name="shirt-outline" size={12} />
      ) : (
        <Feather color={color} name="map-pin" size={12} />
      )}
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    borderRadius: radii.chip,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  filled: {
    backgroundColor: colors.surfaceCardAlt,
    borderColor: colors.borderDefault,
    borderWidth: StyleSheet.hairlineWidth,
  },
  outlined: {
    backgroundColor: colors.surfaceCardAlt,
    borderColor: colors.borderDefault,
    borderWidth: StyleSheet.hairlineWidth,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '500',
  },
});
