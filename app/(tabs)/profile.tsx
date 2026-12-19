import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import {
  ProfileHeader,
  ProfileStatStrip,
  SettingsGroup,
} from '../../components/profile';
import { useAuth } from '../../lib/auth-context';
import { supabase } from '../../lib/supabase';
import { colors } from '../../lib/theme';
import { setRoleTitle } from '../../lib/users';
import { formatRole, formatRoleTitle, useProfile } from '../../lib/use-profile';

export default function ProfileScreen() {
  const { session, ready } = useAuth();
  const { user, initials, fullName, avatarUrl } = useProfile();
  const router = useRouter();
  const canEditRole = user?.role === 'leadership' || user?.role === 'exec';
  const [editingRole, setEditingRole] = useState(false);
  const [roleDraft, setRoleDraft] = useState('');
  const [savedTitle, setSavedTitle] = useState<{
    userId: string;
    title: string | null;
  } | null>(null);
  const [savingRole, setSavingRole] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);
  const roleTitle =
    savedTitle && savedTitle.userId === user?.id
      ? savedTitle.title
      : (user?.role_title ?? null);

  if (!ready || !session) {
    return null;
  }

  const email = user?.email ?? session.user.email ?? '';
  const role = user ? formatRoleTitle(user.role, roleTitle) : 'Active';
  const committee = user?.committee?.trim() || '—';

  async function saveRoleTitle() {
    setSavingRole(true);
    setRoleError(null);
    const result = await setRoleTitle(roleDraft);
    setSavingRole(false);
    if (result.error) {
      setRoleError(result.error);
      return;
    }
    if (user) {
      setSavedTitle({ userId: user.id, title: result.title });
    }
    setEditingRole(false);
  }
  const phone = user?.phone?.trim() || null;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <ProfileHeader
          email={email}
          imageUri={avatarUrl}
          initials={initials}
          name={fullName}
          phone={phone}
        />
        <ProfileStatStrip
          canEditRole={canEditRole}
          committee={committee}
          editingRole={editingRole}
          onCancelRole={() => {
            setEditingRole(false);
            setRoleError(null);
          }}
          onChangeRoleDraft={setRoleDraft}
          onEditRole={() => {
            setRoleDraft(roleTitle ?? '');
            setRoleError(null);
            setEditingRole(true);
          }}
          onSaveRole={saveRoleTitle}
          role={role}
          roleDraft={roleDraft}
          roleError={roleError}
          rolePlaceholder={user ? formatRole(user.role) : 'Role'}
          savingRole={savingRole}
        />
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
