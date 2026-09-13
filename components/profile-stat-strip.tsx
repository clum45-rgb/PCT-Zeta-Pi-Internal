import { StyleSheet, Text, View } from 'react-native';
import { cardShadow, colors } from '../lib/theme';

type ProfileStatStripProps = {
  role: string;
  committee: string;
};

export function ProfileStatStrip({ role, committee }: ProfileStatStripProps) {
  return (
    <View style={styles.card}>
      <View style={styles.column}>
        <Text style={styles.label}>Role</Text>
        <Text style={styles.value}>{role}</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.column}>
        <Text style={styles.label}>Committee</Text>
        <Text style={styles.value}>{committee}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    ...cardShadow,
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: -28,
    paddingVertical: 14,
  },
  column: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 12,
  },
  divider: {
    backgroundColor: colors.chipBorder,
    width: 1,
  },
  label: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  value: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
});
