import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { MemberSelector } from '../members/member-selector';
import type { AssignableMember } from '../../types';
import { displayName, initialsFromNames } from '../../lib/dates';
import { fetchAssignableMembers } from '../../lib/tasks';
import { colors, type } from '../../lib/theme';
import { formatRoleTitle } from '../../lib/use-profile';
import { Avatar } from '../ui/avatar';

type AssigneePickerProps = {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
};

export function AssigneePicker({ selectedIds, onChange }: AssigneePickerProps) {
  const [members, setMembers] = useState<AssignableMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const result = await fetchAssignableMembers();
      if (cancelled) {
        return;
      }
      setMembers(result.data);
      setLoadError(result.error);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);

  function toggleMember(id: string) {
    if (selected.has(id)) {
      onChange(selectedIds.filter((current) => current !== id));
      return;
    }
    onChange([...selectedIds, id]);
  }

  function toggleVisible(visible: AssignableMember[]) {
    const visibleIds = new Set(visible.map((member) => member.id));
    const allVisibleSelected =
      visible.length > 0 && visible.every((member) => selected.has(member.id));
    if (allVisibleSelected) {
      onChange(selectedIds.filter((id) => !visibleIds.has(id)));
      return;
    }
    const next = new Set(selectedIds);
    for (const id of visibleIds) {
      next.add(id);
    }
    onChange([...next]);
  }

  return (
    <MemberSelector
      error={loadError}
      loading={loading}
      members={members}
      renderMember={(member) => (
        <AssigneeRow
          checked={selected.has(member.id)}
          member={member}
          onPress={() => toggleMember(member.id)}
        />
      )}
      toolbar={(filtered) => (
        <SelectAll
          count={selectedIds.length}
          disabled={filtered.length === 0}
          label={
            filtered.length > 0 &&
            filtered.every((member) => selected.has(member.id))
              ? 'Clear'
              : 'Select all'
          }
          onPress={() => toggleVisible(filtered)}
        />
      )}
    />
  );
}

function SelectAll({
  count,
  label,
  disabled,
  onPress,
}: {
  count: number;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <View style={styles.selectRow}>
      <Text style={styles.count}>{count} selected</Text>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
      >
        <Text
          style={[styles.selectAll, disabled ? styles.selectAllDisabled : null]}
        >
          {label}
        </Text>
      </Pressable>
    </View>
  );
}

function AssigneeRow({
  member,
  checked,
  onPress,
}: {
  member: AssignableMember;
  checked: boolean;
  onPress: () => void;
}) {
  const name = displayName(member.first_name, member.last_name);
  const committeeName = member.committee?.trim();
  const roleLabel = formatRoleTitle(member.role, member.role_title);
  const meta = committeeName ? `${roleLabel} · ${committeeName}` : roleLabel;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onPress}
      style={styles.row}
    >
      <View style={[styles.checkbox, checked ? styles.checkboxOn : null]}>
        {checked ? (
          <Feather color={colors.textOnPurple} name="check" size={14} />
        ) : null}
      </View>
      <Avatar
        imageUri={member.avatar_url}
        initials={initialsFromNames(member.first_name, member.last_name)}
        size={36}
      />
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.name}>
          {name}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {meta}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  selectRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  count: {
    color: colors.textSecondary,
    ...type.meta,
  },
  selectAll: {
    color: colors.purplePrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  selectAllDisabled: {
    opacity: 0.4,
  },
  row: {
    alignItems: 'center',
    borderBottomColor: colors.borderDefault,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 10,
  },
  checkbox: {
    alignItems: 'center',
    borderColor: colors.borderDefault,
    borderRadius: 4,
    borderWidth: 1.5,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  checkboxOn: {
    backgroundColor: colors.purplePrimary,
    borderColor: colors.purplePrimary,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  meta: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 2,
  },
});
