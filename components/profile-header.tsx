import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii } from '../lib/theme';
import { Avatar } from './avatar';

type ProfileHeaderProps = {
  name: string;
  email: string;
  initials: string;
};

export function ProfileHeader({ name, email, initials }: ProfileHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 20 }]}>
      <Avatar initials={initials} size={64} />
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.email}>{email}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderBottomLeftRadius: radii.banner,
    borderBottomRightRadius: radii.banner,
    minHeight: 148,
    paddingBottom: 52,
    paddingHorizontal: 20,
  },
  name: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
  },
  email: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    marginTop: 4,
  },
});
