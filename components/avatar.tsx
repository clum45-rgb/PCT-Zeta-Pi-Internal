import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../lib/theme';

export function Avatar({ initials }: { initials: string }) {
  return (
    <View style={styles.circle}>
      <Text style={styles.initials}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    backgroundColor: colors.gold,
    borderRadius: radii.avatar,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  initials: {
    color: colors.purple,
    fontSize: 14,
    fontWeight: '700',
  },
});
