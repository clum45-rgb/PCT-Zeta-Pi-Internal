import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import { ProfileHeader } from '../../components/profile-header';
import { ProfileStatStrip } from '../../components/profile-stat-strip';
import { SettingsGroup } from '../../components/settings-group';
import { useAuth } from '../../lib/auth-context';
import { supabase } from '../../lib/supabase';
import { colors } from '../../lib/theme';
import { formatRole, useProfile } from '../../lib/use-profile';

export default function ProfileScreen() {
  const { session, ready } = useAuth();
  const { user, initials, fullName, avatarUrl } = useProfile();
  const router = useRouter();

  if (!ready || !session) {
    return null;
  }

  const email = user?.email ?? session.user.email ?? '';
  const role = user ? formatRole(user.role) : 'Active';
  const committee = user?.committee?.trim() || '—';
  const phone = user?.phone?.trim() || null;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <ProfileHeader
          email={email}
          imageUri={avatarUrl}
          initials={initials}
          name={fullName}
          phone={phone}
        />
        <ProfileStatStrip committee={committee} role={role} />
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
            {
              icon: 'lock',
              label: 'Privacy',
              onPress: () => router.push('/account/privacy'),
            },
          ]}
          title="Account"
        />
        <SettingsGroup
          rows={[
            {
              icon: 'help-circle',
              label: 'Help & feedback',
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
          onPress={() => supabase.auth.signOut()}
          style={styles.signOut}
        >
          <Feather color={colors.destructiveText} name="log-out" size={16} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </View>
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
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginHorizontal: 16,
    marginTop: 20,
    paddingVertical: 14,
  },
  signOutText: {
    color: colors.destructiveText,
    fontSize: 15,
    fontWeight: '500',
  },
});
