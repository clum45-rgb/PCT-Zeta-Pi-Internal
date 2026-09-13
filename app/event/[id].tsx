import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors, spacing, type } from '../../lib/theme';

export default function EventDetailStub() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Event details</Text>
      <Text style={styles.muted}>Coming soon.</Text>
      <Text style={styles.id}>{id}</Text>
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
  id: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 16,
  },
});
