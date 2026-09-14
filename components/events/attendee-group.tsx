import { StyleSheet, Text, View } from 'react-native';
import type { RsvpMember, RsvpStatus } from '../../types';
import { displayName, initialsFromNames } from '../../lib/dates';
import { colors, type } from '../../lib/theme';
import { Avatar } from '../ui/avatar';

const STATUS_COPY: Record<
  RsvpStatus,
  { label: string; color: string }
> = {
  going: { label: 'Going', color: colors.rsvpGoing },
  late: { label: 'Late', color: colors.rsvpLate },
  not_going: { label: 'Not going', color: colors.rsvpNotGoing },
};

type AttendeeGroupProps = {
  status: RsvpStatus;
  members: RsvpMember[];
  currentUserId?: string;
};

export function AttendeeGroup({
  status,
  members,
  currentUserId,
}: AttendeeGroupProps) {
  if (members.length === 0) {
    return null;
  }

  const copy = STATUS_COPY[status];

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: copy.color }]} />
        <Text style={styles.headerLabel}>
          {copy.label} · {members.length}
        </Text>
      </View>
      {members.map((member, index) => {
        const name = displayName(member.first_name, member.last_name);
        const isYou = member.user_id === currentUserId;

        return (
          <View
            key={member.id}
            style={[styles.row, index === 0 ? null : styles.rowBorder]}
          >
            <Avatar
              imageUri={member.avatar_url}
              initials={initialsFromNames(member.first_name, member.last_name)}
              size={36}
            />
            <Text style={styles.name}>
              {name}
              {isYou ? <Text style={styles.you}> (you)</Text> : null}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 20,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  dot: {
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  headerLabel: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
  },
  rowBorder: {
    borderTopColor: colors.borderDefault,
    borderTopWidth: 0.5,
  },
  name: {
    color: colors.textPrimary,
    ...type.body,
    flex: 1,
  },
  you: {
    color: colors.textMuted,
  },
});
