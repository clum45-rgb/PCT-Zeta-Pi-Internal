import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors } from '../lib/theme';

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
            <Feather color={colors.purple} name={row.icon} size={18} />
            <Text style={styles.rowLabel}>{row.label}</Text>
            <Feather color={colors.textMuted} name="chevron-right" size={18} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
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
    borderTopColor: colors.chipBorder,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
  },
});
