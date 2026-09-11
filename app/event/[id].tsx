import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors } from '../../lib/theme';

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
    backgroundColor: colors.surface,
    flex: 1,
    padding: 24,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '600',
  },
  muted: {
    color: colors.textMuted,
    marginTop: 8,
  },
  id: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 16,
  },
});
