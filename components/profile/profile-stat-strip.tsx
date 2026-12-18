import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { cardShadow, colors, radii, spacing, type } from '../../lib/theme';

type ProfileStatStripProps = {
  role: string;
  committee: string;
  canEditRole?: boolean;
  editingRole?: boolean;
  roleDraft?: string;
  rolePlaceholder?: string;
  savingRole?: boolean;
  roleError?: string | null;
  onEditRole?: () => void;
  onChangeRoleDraft?: (value: string) => void;
  onSaveRole?: () => void;
  onCancelRole?: () => void;
};

export function ProfileStatStrip({
  role,
  committee,
  canEditRole = false,
  editingRole = false,
  roleDraft = '',
  rolePlaceholder = '',
  savingRole = false,
  roleError = null,
  onEditRole,
  onChangeRoleDraft,
  onSaveRole,
  onCancelRole,
}: ProfileStatStripProps) {
  return (
    <View style={styles.card}>
      <View style={styles.column}>
        <Text style={styles.label}>Role</Text>
        <View style={styles.valueRow}>
          {editingRole ? (
            <TextInput
              autoFocus
              editable={!savingRole}
              maxLength={60}
              onChangeText={onChangeRoleDraft}
              placeholder={rolePlaceholder}
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              value={roleDraft}
            />
          ) : (
            <Text numberOfLines={2} style={styles.value}>
              {role}
            </Text>
          )}
          {canEditRole ? (
            <View style={styles.actions}>
              {editingRole ? (
                <Pressable
                  accessibilityLabel="Cancel role name"
                  disabled={savingRole}
                  hitSlop={8}
                  onPress={onCancelRole}
                >
                  <Feather color={colors.textMuted} name="x" size={15} />
                </Pressable>
              ) : null}
              <Pressable
                accessibilityLabel={
                  editingRole ? 'Save role name' : 'Edit role name'
                }
                disabled={savingRole}
                hitSlop={8}
                onPress={editingRole ? onSaveRole : onEditRole}
              >
                <Feather
                  color={colors.purplePrimary}
                  name={editingRole ? 'check' : 'edit-2'}
                  size={15}
                />
              </Pressable>
            </View>
          ) : null}
        </View>
        {roleError ? <Text style={styles.error}>{roleError}</Text> : null}
      </View>
      <View style={styles.divider} />
      <View style={styles.column}>
        <Text style={styles.label}>Committee</Text>
        <Text numberOfLines={2} style={styles.value}>
          {committee}
        </Text>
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
  valueRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
  },
  value: {
    color: colors.textPrimary,
    flexShrink: 1,
    textAlign: 'center',
    ...type.cardTitle,
  },
  input: {
    color: colors.textPrimary,
    flex: 1,
    minWidth: 0,
    paddingVertical: 0,
    textAlign: 'center',
    ...type.cardTitle,
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  error: {
    color: colors.destructiveText,
    marginTop: 4,
    textAlign: 'center',
    ...type.meta,
  },
});
