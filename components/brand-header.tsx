import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii } from '../lib/theme';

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
    backgroundColor: colors.purple,
    borderBottomLeftRadius: radii.banner,
    borderBottomRightRadius: radii.banner,
    paddingHorizontal: 20,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  copy: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    color: colors.white,
    fontSize: 24,
    fontWeight: '600',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    marginTop: 4,
  },
});
