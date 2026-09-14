import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, type } from '../../lib/theme';

export function ComingSoon({ title }: { title: string }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.muted}>Coming soon.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfacePage,
    flex: 1,
    padding: spacing.screen,
  },
  title: {
    color: colors.textPrimary,
    ...type.screenTitle,
  },
  muted: {
    color: colors.textMuted,
    ...type.body,
    marginTop: 8,
  },
});
