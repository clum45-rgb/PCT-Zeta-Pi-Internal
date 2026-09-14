import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { MemberAttendanceSummary } from '../../types';
import { displayName, initialsFromNames } from '../../lib/dates';
import { cardShadow, colors, radii, spacing, type } from '../../lib/theme';
import { AttendanceCountPill } from './attendance-count-pill';
import { Avatar } from '../ui/avatar';

type OverviewMemberRowProps = {
  member: MemberAttendanceSummary;
  onPress: () => void;
};

export function OverviewMemberRow({ member, onPress }: OverviewMemberRowProps) {
  const name = displayName(member.first_name, member.last_name);

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}>
      <Avatar
        imageUri={member.avatar_url}
        initials={initialsFromNames(member.first_name, member.last_name)}
        size={40}
      />
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.name}>
          {name}
        </Text>
        <View style={styles.pills}>
          <AttendanceCountPill count={member.unexcusedLate} kind="late" />
          <AttendanceCountPill count={member.unexcusedAbsent} kind="absent" />
        </View>
      </View>
      <Feather color={colors.textMuted} name="chevron-right" size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    ...cardShadow,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
    paddingHorizontal: spacing.card,
    paddingVertical: 12,
  },
  copy: {
    flex: 1,
  },
  name: {
    color: colors.textPrimary,
    ...type.cardTitle,
    marginBottom: 6,
  },
  pills: {
    flexDirection: 'row',
    gap: 6,
  },
});
