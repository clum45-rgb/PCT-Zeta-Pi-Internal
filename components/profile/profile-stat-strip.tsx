import { StyleSheet, Text, View } from 'react-native';
import { cardShadow, colors, radii, spacing, type } from '../../lib/theme';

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
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    ...cardShadow,
    flexDirection: 'row',
    marginHorizontal: spacing.screen,
    marginTop: -28,
    paddingVertical: 14,
  },
  column: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 12,
  },
  divider: {
    backgroundColor: colors.borderDefault,
    width: StyleSheet.hairlineWidth,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 4,
  },
  value: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
});
