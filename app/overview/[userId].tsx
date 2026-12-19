import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  AttendanceSection,
  AttendanceStatStrip,
  MemberAttendanceHeader,
} from '../../components/attendance';
import { PledgeDisciplineSection } from '../../components/members/pledge-discipline-section';
import { useAuth } from '../../lib/auth-context';
import { displayName, initialsFromNames } from '../../lib/dates';
import { formatRoleTitle } from '../../lib/roles';
import { useMemberAttendance } from '../../lib/use-member-attendance';
import { useRequireExec } from '../../lib/use-require-exec';
import { colors, spacing, type } from '../../lib/theme';

export default function MemberAttendanceScreen() {
  const { allowed, checking, role } = useRequireExec(true);
  const { session } = useAuth();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const router = useRouter();
  const { member, absences, lates, loading, error, savingId, toggleExcused } =
    useMemberAttendance(userId);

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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <MemberAttendanceHeader
          committee={member.committee?.trim() || '—'}
          imageUri={member.avatar_url}
          initials={initialsFromNames(member.first_name, member.last_name)}
          name={name}
          onBack={() => router.replace('/overview')}
          role={formatRoleTitle(member.role, member.role_title)}
        />
        <View style={styles.body}>
          {role === 'pledge_ed' &&
          member.role === 'pledge' &&
          member.id === userId &&
          session ? (
            <PledgeDisciplineSection
              canIssue
              key={`${session.user.id}:${member.id}`}
              pledgeId={member.id}
            />
          ) : null}
          <Text accessibilityRole="header" style={styles.heading}>
            Attendance
          </Text>
          <AttendanceStatStrip
            absent={member.unexcusedAbsent}
            late={member.unexcusedLate}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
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
  heading: {
    color: colors.textPrimary,
    ...type.cardTitle,
    marginBottom: 10,
    marginTop: 16,
  },
  state: {
    color: colors.textMuted,
    ...type.body,
    padding: spacing.screen,
  },
  error: {
    color: colors.destructiveText,
    ...type.meta,
    marginTop: 8,
  },
});
