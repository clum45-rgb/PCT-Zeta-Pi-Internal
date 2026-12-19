import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors } from '../../lib/theme';
import { Avatar } from '../ui/avatar';

type EditAvatarProps = {
  initials: string;
  photoUri: string | null;
  onChangePhoto: () => void;
  disabled?: boolean;
};

export function EditAvatar({
  initials,
  photoUri,
  onChangePhoto,
  disabled = false,
}: EditAvatarProps) {
  return (
    <Pressable
      accessibilityLabel="Change profile photo"
      accessibilityRole="button"
      disabled={disabled}
      onPress={onChangePhoto}
      style={styles.wrap}
    >
      <View style={styles.avatarHit}>
        <Avatar imageUri={photoUri} initials={initials} size={72} />
        <View style={styles.badge}>
          <Feather color={colors.textOnPurple} name="camera" size={12} />
        </View>
      </View>
      <Text style={styles.link}>Change photo</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 28,
    marginTop: 16,
  },
  avatarHit: {
    height: 72,
    width: 72,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: 12,
    bottom: 0,
    height: 24,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    width: 24,
  },
  link: {
    color: colors.purplePrimary,
    fontSize: 12,
    marginTop: 10,
  },
});
