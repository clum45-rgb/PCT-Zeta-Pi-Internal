import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, type } from '../../lib/theme';
import { useMemberAttendance } from '../../lib/use-member-attendance';
import { AttendanceSection, AttendanceStatStrip } from '../attendance';

export function ProfileAttendance({ userId }: { userId: string }) {
  const { absences, error, lates, loading, member } =
    useMemberAttendance(userId);

  return (
    <View style={styles.section}>
      {member?.id === userId ? (
        <>
          <AttendanceStatStrip
            absent={member.unexcusedAbsent}
            late={member.unexcusedLate}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <AttendanceSection
            accent="absent"
            records={absences}
            title="Absences"
          />
          <AttendanceSection accent="late" records={lates} title="Lates" />
        </>
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <Text style={styles.message}>
          {loading ? 'Loading attendance…' : 'Attendance is unavailable.'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 16,
    paddingHorizontal: spacing.screen,
  },
  message: {
    color: colors.textMuted,
    ...type.body,
  },
  error: {
    color: colors.destructiveText,
    ...type.body,
  },
});
