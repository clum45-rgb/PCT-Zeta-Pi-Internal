import { StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, radii } from '../lib/theme';

type TagChipProps = {
  label: string;
  icon: 'shirt' | 'map-pin';
  outlined?: boolean;
};

export function TagChip({ label, icon, outlined = false }: TagChipProps) {
  const color = colors.textMuted;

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
    paddingVertical: 5,
  },
  filled: {
    backgroundColor: colors.chipBg,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderColor: colors.chipBorder,
    borderWidth: 1,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
  },
});
