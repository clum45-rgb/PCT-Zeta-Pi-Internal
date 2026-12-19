import { useEffect, useRef } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { cardShadow, colors, radii, spacing, type } from '../../lib/theme';
import { CONTENT_MAX_WIDTH } from '../../lib/viewport';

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
  const inputRef = useRef<TextInput>(null);
  const finishing = useRef(false);
  const { width } = useWindowDimensions();
  const phone = width <= CONTENT_MAX_WIDTH;

  function beginEdit() {
    finishing.current = false;
    onEditRole?.();
    inputRef.current?.focus();
  }

  function finishEdit() {
    if (!phone || !editingRole || finishing.current || savingRole) {
      return;
    }
    finishing.current = true;
    onSaveRole?.();
  }

  useEffect(() => {
    if (!savingRole && roleError) {
      finishing.current = false;
    }
  }, [roleError, savingRole]);

  return (
    <View style={styles.card}>
      <View style={styles.column}>
        <Text style={styles.label}>Role</Text>
        {editingRole ? null : (
          <View
            style={[
              styles.valueRow,
              canEditRole ? styles.valueRowEditable : null,
            ]}
          >
            <Text numberOfLines={2} style={styles.value}>
              {role}
            </Text>
            {canEditRole ? (
              <Pressable
                accessibilityLabel="Edit role name"
                hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
                onPress={beginEdit}
                style={styles.editButton}
              >
                <Feather color={colors.purplePrimary} name="edit-2" size={15} />
              </Pressable>
            ) : null}
          </View>
        )}
        {canEditRole ? (
          <TextInput
            ref={inputRef}
            editable={!savingRole}
            maxLength={60}
            onBlur={finishEdit}
            onChangeText={onChangeRoleDraft}
            onSubmitEditing={finishEdit}
            placeholder={rolePlaceholder}
            placeholderTextColor={colors.textMuted}
            pointerEvents={editingRole ? 'auto' : 'none'}
            returnKeyType="done"
            style={editingRole ? styles.input : styles.focusTrap}
            value={roleDraft}
          />
        ) : null}
        {editingRole && !phone ? (
          <View style={styles.actions}>
            <Pressable
              accessibilityLabel="Cancel role name"
              disabled={savingRole}
              onPress={onCancelRole}
              style={styles.iconButton}
            >
              <Feather color={colors.textMuted} name="x" size={18} />
            </Pressable>
            <Pressable
              accessibilityLabel="Save role name"
              disabled={savingRole}
              onPress={onSaveRole}
              style={styles.iconButton}
            >
              <Feather color={colors.purplePrimary} name="check" size={18} />
            </Pressable>
          </View>
        ) : null}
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
    minWidth: 0,
    paddingHorizontal: 10,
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
    alignSelf: 'stretch',
    justifyContent: 'center',
    position: 'relative',
  },
  valueRowEditable: {
    paddingHorizontal: 26,
  },
  editButton: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    top: 0,
    width: 24,
  },
  value: {
    color: colors.textPrimary,
    flexShrink: 1,
    textAlign: 'center',
    ...type.cardTitle,
  },
  input: {
    alignSelf: 'stretch',
    backgroundColor: colors.surfacePage,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.textPrimary,
    minHeight: 36,
    paddingHorizontal: 8,
    paddingVertical: 6,
    textAlign: 'center',
    width: '100%',
    ...type.cardTitle,
  },
  focusTrap: {
    height: 1,
    opacity: 0,
    position: 'absolute',
    width: 1,
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 8,
  },
  iconButton: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  error: {
    color: colors.destructiveText,
    marginTop: 4,
    textAlign: 'center',
    ...type.meta,
  },
});
