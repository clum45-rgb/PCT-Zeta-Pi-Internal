import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { colors, radii, spacing, type } from '../../lib/theme';
import { Avatar } from '../ui/avatar';

type ProfileHeaderProps = {
  name: string;
  email: string;
  initials: string;
  imageUri?: string | null;
  phone?: string | null;
  onOpenSettings: () => void;
};

export function ProfileHeader({
  name,
  email,
  initials,
  imageUri,
  phone,
  onOpenSettings,
}: ProfileHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.banner, { paddingTop: insets.top + 20 }]}>
      <Pressable
        accessibilityLabel="Open profile settings"
        accessibilityRole="button"
        onPress={onOpenSettings}
        style={[styles.settingsButton, { top: insets.top + 8 }]}
      >
        <Feather color={colors.textOnPurple} name="menu" size={24} />
      </Pressable>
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
  settingsButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    position: 'absolute',
    right: spacing.screen,
    width: 44,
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
