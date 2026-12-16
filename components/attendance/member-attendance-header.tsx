import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { colors, radii, spacing } from '../../lib/theme';
import { Avatar } from '../ui/avatar';

type MemberAttendanceHeaderProps = {
  name: string;
  role: string;
  committee: string;
  initials: string;
  imageUri?: string | null;
  onBack: () => void;
};

export function MemberAttendanceHeader({
  name,
  role,
  committee,
  initials,
  imageUri,
  onBack,
}: MemberAttendanceHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 8 }]}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityLabel="Go back"
          hitSlop={8}
          onPress={onBack}
          style={styles.back}
        >
          <Feather color={colors.textOnPurple} name="chevron-left" size={22} />
        </Pressable>
        <Text style={styles.screenLabel}>Member attendance</Text>
        <View style={styles.back} />
      </View>
      <View style={styles.identity}>
        <Avatar imageUri={imageUri} initials={initials} size={52} />
        <View style={styles.copy}>
          <Text numberOfLines={1} style={styles.name}>
            {name}
          </Text>
          <Text numberOfLines={1} style={styles.role}>
            {role}
          </Text>
          <Text numberOfLines={1} style={styles.committee}>
            {committee}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.purplePrimary,
    borderBottomLeftRadius: radii.banner,
    borderBottomRightRadius: radii.banner,
    paddingBottom: 48,
    paddingHorizontal: spacing.screen,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 16,
  },
  back: {
    minWidth: 32,
  },
  screenLabel: {
    color: 'rgba(255,255,255,0.72)',
    flex: 1,
    fontSize: 12,
    fontWeight: '400',
    textAlign: 'center',
  },
  identity: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  copy: {
    flex: 1,
  },
  name: {
    color: colors.textOnPurple,
    fontSize: 18,
    fontWeight: '500',
  },
  role: {
    color: colors.textOnPurple,
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
  },
  committee: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 13,
    fontWeight: '400',
    marginTop: 4,
  },
});
