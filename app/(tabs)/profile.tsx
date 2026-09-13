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
  const { user, initials } = useProfile();
  const router = useRouter();

  if (!ready || !session) {
    return null;
  }

  const name = user?.name ?? 'Member';
  const email = user?.email ?? session.user.email ?? '';
  const role = user ? formatRole(user.role) : 'Active';
  const committee = user?.committee?.trim() || '—';

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <ProfileHeader email={email} initials={initials} name={name} />
        <ProfileStatStrip committee={committee} role={role} />
        <SettingsGroup
          rows={[
            {
              icon: 'user',
              label: 'Edit profile',
              onPress: () =>
                router.push({
                  pathname: '/account/[slug]',
                  params: { slug: 'edit-profile' },
                }),
            },
            {
              icon: 'bell',
              label: 'Notifications',
              onPress: () =>
                router.push({
                  pathname: '/account/[slug]',
                  params: { slug: 'notifications' },
                }),
            },
            {
              icon: 'lock',
              label: 'Privacy',
              onPress: () =>
                router.push({
                  pathname: '/account/[slug]',
                  params: { slug: 'privacy' },
                }),
            },
          ]}
          title="ACCOUNT"
        />
        <SettingsGroup
          rows={[
            {
              icon: 'help-circle',
              label: 'Help & feedback',
              onPress: () =>
                router.push({
                  pathname: '/support/[slug]',
                  params: { slug: 'help' },
                }),
            },
            {
              icon: 'file-text',
              label: 'Chapter handbook',
              onPress: () =>
                router.push({
                  pathname: '/support/[slug]',
                  params: { slug: 'handbook' },
                }),
            },
          ]}
          title="SUPPORT"
        />
        <Pressable
          onPress={() => supabase.auth.signOut()}
          style={styles.signOut}
        >
          <Feather color={colors.destructive} name="log-out" size={18} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  signOut: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.chipBorder,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 28,
    paddingVertical: 14,
  },
  signOutText: {
    color: colors.destructive,
    fontSize: 16,
    fontWeight: '600',
  },
});
