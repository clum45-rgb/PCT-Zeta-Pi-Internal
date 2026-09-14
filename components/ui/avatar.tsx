import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../../lib/theme';

export function Avatar({
  initials,
  size = 44,
  imageUri,
}: {
  initials: string;
  size?: number;
  imageUri?: string | null;
}) {
  return (
    <View
      style={[
        styles.circle,
        { height: size, width: size, borderRadius: size / 2 },
      ]}
    >
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={{
            borderRadius: size / 2,
            height: size,
            width: size,
          }}
        />
      ) : (
        <Text style={[styles.initials, { fontSize: size * 0.32 }]}>
          {initials}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    backgroundColor: colors.goldAccent,
    borderRadius: radii.avatar,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    color: colors.purplePrimary,
    fontWeight: '500',
  },
});
