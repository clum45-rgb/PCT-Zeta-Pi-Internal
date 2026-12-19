import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PledgeDisciplineSection } from '../../components/members/pledge-discipline-section';
import { ProfileHeader, ProfileStatStrip } from '../../components/profile';
import { ProfileAttendance } from '../../components/profile/profile-attendance';
import { useAuth } from '../../lib/auth-context';
import { canEditRoleTitle, formatRole, formatRoleTitle } from '../../lib/roles';
import { colors, radii, spacing, type } from '../../lib/theme';
import { setRoleTitle } from '../../lib/users';
import { useProfile } from '../../lib/use-profile';

type ProfileTab = 'attendance' | 'pledge';

const PROFILE_TABS: { id: ProfileTab; label: string }[] = [
  { id: 'attendance', label: 'Attendance' },
  { id: 'pledge', label: 'Pledge' },
];

export default function ProfileScreen() {
  const { session, ready } = useAuth();
  const { user, initials, fullName, avatarUrl } = useProfile();
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: ProfileTab }>();
  const canEditRole = canEditRoleTitle(user?.role);
  const selectedTab = tab === 'pledge' ? 'pledge' : 'attendance';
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
  const isPledge = user?.id === session.user.id && user.role === 'pledge';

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
          onOpenSettings={() => router.navigate('/profile/sheet')}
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
        {isPledge ? (
          <View accessibilityRole="tablist" style={styles.tabs}>
            {PROFILE_TABS.map((tab) => {
              const selected = tab.id === selectedTab;
              return (
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  key={tab.id}
                  onPress={() => router.setParams({ tab: tab.id })}
                  style={[styles.tab, selected && styles.selectedTab]}
                >
                  <Text
                    style={[styles.tabLabel, selected && styles.selectedLabel]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <Text accessibilityRole="header" style={styles.attendanceHeading}>
            Attendance
          </Text>
        )}
        {isPledge && selectedTab === 'pledge' ? (
          <View style={styles.discipline}>
            <PledgeDisciplineSection
              key={session.user.id}
              pledgeId={session.user.id}
            />
          </View>
        ) : (
          <ProfileAttendance key={session.user.id} userId={session.user.id} />
        )}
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
  attendanceHeading: {
    color: colors.textPrimary,
    ...type.cardTitle,
    marginHorizontal: spacing.screen,
    marginTop: 16,
  },
  tabs: {
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    flexDirection: 'row',
    gap: 2,
    marginHorizontal: spacing.screen,
    marginTop: 16,
    padding: 3,
  },
  tab: {
    borderRadius: radii.input - 3,
    flex: 1,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  selectedTab: {
    backgroundColor: colors.purplePrimary,
  },
  tabLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  selectedLabel: {
    color: colors.textOnPurple,
  },
  discipline: {
    paddingHorizontal: spacing.screen,
  },
});
