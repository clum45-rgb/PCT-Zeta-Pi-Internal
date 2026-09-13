import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors } from '../../lib/theme';

const TITLES: Record<string, string> = {
  'edit-profile': 'Edit profile',
  notifications: 'Notifications',
  privacy: 'Privacy',
};

export default function AccountStubScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const title = TITLES[slug ?? ''] ?? 'Account';

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.muted}>Coming soon.</Text>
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
});
