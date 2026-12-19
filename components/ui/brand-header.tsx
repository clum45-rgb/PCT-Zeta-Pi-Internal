import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii, type } from '../../lib/theme';

type BrandHeaderProps = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  overlap?: boolean;
};

export function BrandHeader({
  title,
  subtitle,
  right,
  overlap = false,
}: BrandHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.banner,
        { paddingTop: insets.top + 16, paddingBottom: overlap ? 48 : 20 },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.copy}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.purplePrimary,
    borderBottomLeftRadius: radii.banner,
    borderBottomRightRadius: radii.banner,
    paddingHorizontal: 16,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  copy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 12,
  },
  title: {
    color: colors.textOnPurple,
    fontSize: 24,
    fontWeight: '600',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.75)',
    ...type.body,
    marginTop: 4,
  },
});
