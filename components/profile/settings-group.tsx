import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, radii, spacing, type } from '../../lib/theme';

export type SettingsRow = {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress: () => void;
};

type SettingsGroupProps = {
  title: string;
  rows: SettingsRow[];
};

export function SettingsGroup({ title, rows }: SettingsGroupProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{title}</Text>
      <View style={styles.card}>
        {rows.map((row, index) => (
          <Pressable
            key={row.label}
            onPress={row.onPress}
            style={[styles.row, index > 0 ? styles.rowBorder : null]}
          >
            <Feather color={colors.purplePrimary} name={row.icon} size={16} />
            <Text style={styles.rowLabel}>{row.label}</Text>
            <Feather color={colors.textMuted} name="chevron-right" size={16} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.section,
    paddingHorizontal: spacing.screen,
  },
  sectionLabel: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  rowBorder: {
    borderTopColor: colors.borderDefault,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: {
    color: colors.textPrimary,
    flex: 1,
    ...type.body,
  },
});
