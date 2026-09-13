import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../lib/theme';

export function Avatar({
  initials,
  size = 44,
}: {
  initials: string;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.circle,
        { height: size, width: size, borderRadius: size / 2 },
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.32 }]}>
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    backgroundColor: colors.gold,
    borderRadius: radii.avatar,
    justifyContent: 'center',
  },
  initials: {
    color: colors.purple,
    fontWeight: '700',
  },
});
