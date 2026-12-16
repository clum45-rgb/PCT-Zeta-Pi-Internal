import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  AttendanceSection,
  AttendanceStatStrip,
  MemberAttendanceHeader,
  RoleControl,
} from '../../components/attendance';
import { displayName, initialsFromNames } from '../../lib/dates';
import { useMemberAttendance } from '../../lib/use-member-attendance';
import { useRequireExec } from '../../lib/use-require-exec';
import { colors, spacing, type } from '../../lib/theme';
import { formatRole } from '../../lib/use-profile';

export default function MemberAttendanceScreen() {
  const { allowed, checking } = useRequireExec(true);
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const router = useRouter();
  const {
    member,
    absences,
    lates,
    loading,
    error,
    savingId,
    savingRole,
    toggleExcused,
    setRole,
  } = useMemberAttendance(userId);

  if (checking || !allowed) {
    return null;
  }

  if (loading && !member) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <Text style={styles.state}>Loading…</Text>
      </View>
    );
  }

  if (!member) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <Text style={styles.state}>{error ?? 'Member not found.'}</Text>
      </View>
    );
  }

  const name = displayName(member.first_name, member.last_name);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <MemberAttendanceHeader
          committee={member.committee?.trim() || '—'}
          imageUri={member.avatar_url}
          initials={initialsFromNames(member.first_name, member.last_name)}
          name={name}
          onBack={() => router.replace('/overview')}
          role={formatRole(member.role)}
        />
        <AttendanceStatStrip
          absent={member.unexcusedAbsent}
          late={member.unexcusedLate}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.body}>
          {member.role === 'admin' ? null : (
            <RoleControl
              disabled={savingRole}
              onChange={setRole}
              value={member.role}
            />
          )}
          <AttendanceSection
            accent="absent"
            onToggle={toggleExcused}
            records={absences}
            savingId={savingId}
            title="Absences"
          />
          <AttendanceSection
            accent="late"
            onToggle={toggleExcused}
            records={lates}
            savingId={savingId}
            title="Lates"
          />
        </View>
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
  body: {
    paddingHorizontal: spacing.screen,
  },
  state: {
    color: colors.textMuted,
    ...type.body,
    padding: spacing.screen,
  },
  error: {
    color: colors.destructiveText,
    ...type.meta,
    marginHorizontal: spacing.screen,
    marginTop: 8,
  },
});
