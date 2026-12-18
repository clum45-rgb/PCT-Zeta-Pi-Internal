import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { UserRole } from '../../types';
import { colors, radii, type } from '../../lib/theme';

type AssignableRole = Exclude<UserRole, 'admin'>;

const ROLES: { role: AssignableRole; label: string }[] = [
  { role: 'pledge', label: 'Pledge' },
  { role: 'active', label: 'Active' },
  { role: 'leadership', label: 'Leadership' },
  { role: 'exec', label: 'Exec' },
];

type RoleControlProps = {
  value: AssignableRole;
  disabled?: boolean;
  onChange: (role: AssignableRole) => void;
};

export function RoleControl({
  value,
  disabled = false,
  onChange,
}: RoleControlProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Role</Text>
      <View style={styles.track}>
        {ROLES.map((item) => {
          const selected = item.role === value;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              disabled={disabled || selected}
              key={item.role}
              onPress={() => onChange(item.role)}
              style={[styles.segment, selected ? styles.segmentSelected : null]}
            >
              <Text
                style={[
                  styles.segmentLabel,
                  selected ? styles.segmentLabelSelected : null,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
    marginBottom: 16,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
  },
  track: {
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    flexDirection: 'row',
    padding: 3,
  },
  segment: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 10,
  },
  segmentSelected: {
    backgroundColor: colors.purplePrimary,
  },
  segmentLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  segmentLabelSelected: {
    color: colors.textOnPurple,
  },
});
