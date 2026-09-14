import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, spacing, type } from '../../lib/theme';
import { Avatar } from '../ui/avatar';

type ProfileHeaderProps = {
  name: string;
  email: string;
  initials: string;
  imageUri?: string | null;
  phone?: string | null;
};

export function ProfileHeader({
  name,
  email,
  initials,
  imageUri,
  phone,
}: ProfileHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 20 }]}>
      <Avatar imageUri={imageUri} initials={initials} size={64} />
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.email}>{email}</Text>
      {phone ? <Text style={styles.email}>{phone}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderBottomLeftRadius: radii.banner,
    borderBottomRightRadius: radii.banner,
    minHeight: 148,
    paddingBottom: 52,
    paddingHorizontal: spacing.screen,
  },
  name: {
    color: colors.textOnPurple,
    ...type.cardTitle,
    marginTop: 12,
  },
  email: {
    color: 'rgba(255,255,255,0.72)',
    ...type.meta,
    marginTop: 4,
  },
});
