import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import { SettingsGroup } from '../../components/profile';
import { useAuth } from '../../lib/auth-context';
import { supabase } from '../../lib/supabase';
import { colors, radii, spacing } from '../../lib/theme';

export default function ProfileSettingsScreen() {
  const { ready, session } = useAuth();
  const router = useRouter();

  if (!ready || !session) {
    return null;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <StatusBar style="dark" />
      <SettingsGroup
        rows={[
          {
            icon: 'user',
            label: 'Edit profile',
            onPress: () => router.push('/profile/edit'),
          },
          {
            icon: 'bell',
            label: 'Notifications',
            onPress: () => router.push('/account/notifications'),
          },
        ]}
        title="Account"
      />
      <SettingsGroup
        rows={[
          {
            icon: 'help-circle',
            label: 'Help',
            onPress: () => router.push('/support/help'),
          },
          {
            icon: 'file-text',
            label: 'Chapter handbook',
            onPress: () => router.push('/support/handbook'),
          },
        ]}
        title="Support"
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => supabase.auth.signOut()}
        style={styles.signOut}
      >
        <Feather color={colors.destructiveText} name="log-out" size={16} />
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfacePage,
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  signOut: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginHorizontal: spacing.screen,
    marginTop: 20,
    paddingVertical: 14,
  },
  signOutText: {
    color: colors.destructiveText,
    fontSize: 15,
    fontWeight: '500',
  },
});
