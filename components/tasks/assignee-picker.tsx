import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { AssignableMember, UserRole } from '../../types';
import { displayName, initialsFromNames } from '../../lib/dates';
import { fetchAssignableMembers } from '../../lib/tasks';
import { colors, radii, type } from '../../lib/theme';
import { formatRole } from '../../lib/use-profile';
import { Avatar } from '../ui/avatar';

type RoleFilter = 'all' | UserRole;

const ROLE_FILTERS: { id: RoleFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pledge', label: 'Pledge' },
  { id: 'active', label: 'Active' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'exec', label: 'Exec' },
];

type AssigneePickerProps = {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
};

export function AssigneePicker({ selectedIds, onChange }: AssigneePickerProps) {
  const [members, setMembers] = useState<AssignableMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [committee, setCommittee] = useState('all');
  const [role, setRole] = useState<RoleFilter>('all');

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

  const committees = useMemo(() => {
    const names = new Set<string>();
    for (const member of members) {
      const value = member.committee?.trim();
      if (value) {
        names.add(value);
      }
    }
    return [...names].sort((a, b) => a.localeCompare(b));
  }, [members]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return members.filter((member) => {
      if (
        committee !== 'all' &&
        (member.committee?.trim() || '') !== committee
      ) {
        return false;
      }
      if (role !== 'all' && member.role !== role) {
        return false;
      }
      if (!needle) {
        return true;
      }
      return displayName(member.first_name, member.last_name)
        .toLowerCase()
        .includes(needle);
    });
  }, [committee, members, query, role]);

  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allVisibleSelected =
    filtered.length > 0 && filtered.every((member) => selected.has(member.id));

  function toggleMember(id: string) {
    if (selected.has(id)) {
      onChange(selectedIds.filter((current) => current !== id));
      return;
    }
    onChange([...selectedIds, id]);
  }

  function toggleVisible() {
    const visibleIds = new Set(filtered.map((member) => member.id));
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
    <View style={styles.wrap}>
      <View style={styles.search}>
        <Feather color={colors.textMuted} name="search" size={16} />
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={setQuery}
          placeholder="Search members"
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
          value={query}
        />
      </View>

      <Text style={styles.filterLabel}>Committee</Text>
      <ScrollView
        contentContainerStyle={styles.chips}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        <FilterChip
          label="All"
          onPress={() => setCommittee('all')}
          selected={committee === 'all'}
        />
        {committees.map((name) => (
          <FilterChip
            key={name}
            label={name}
            onPress={() => setCommittee(name)}
            selected={committee === name}
          />
        ))}
      </ScrollView>

      <Text style={styles.filterLabel}>Role</Text>
      <ScrollView
        contentContainerStyle={styles.chips}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {ROLE_FILTERS.map((filter) => (
          <FilterChip
            key={filter.id}
            label={filter.label}
            onPress={() => setRole(filter.id)}
            selected={role === filter.id}
          />
        ))}
      </ScrollView>

      <View style={styles.selectRow}>
        <Text style={styles.count}>{selectedIds.length} selected</Text>
        <Pressable
          accessibilityRole="button"
          disabled={filtered.length === 0}
          onPress={toggleVisible}
        >
          <Text
            style={[
              styles.selectAll,
              filtered.length === 0 ? styles.selectAllDisabled : null,
            ]}
          >
            {allVisibleSelected ? 'Clear' : 'Select all'}
          </Text>
        </Pressable>
      </View>

      {loadError ? <Text style={styles.error}>{loadError}</Text> : null}
      {loading ? <Text style={styles.muted}>Loading members…</Text> : null}
      {!loading && !loadError && filtered.length === 0 ? (
        <Text style={styles.muted}>No members match this filter.</Text>
      ) : null}

      {filtered.map((member) => {
        const checked = selected.has(member.id);
        const name = displayName(member.first_name, member.last_name);
        const committeeName = member.committee?.trim();
        const meta = committeeName
          ? `${formatRole(member.role)} · ${committeeName}`
          : formatRole(member.role);

        return (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            key={member.id}
            onPress={() => toggleMember(member.id)}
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
      })}
    </View>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected ? styles.chipOn : null]}
    >
      <Text style={[styles.chipLabel, selected ? styles.chipLabelOn : null]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  search: {
    alignItems: 'center',
    backgroundColor: colors.surfacePage,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
  },
  searchInput: {
    color: colors.textPrimary,
    flex: 1,
    ...type.body,
    paddingVertical: 10,
  },
  filterLabel: {
    color: colors.textMuted,
    ...type.meta,
    marginTop: 4,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.chip,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipOn: {
    backgroundColor: colors.purplePrimary,
    borderColor: colors.purplePrimary,
  },
  chipLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  chipLabelOn: {
    color: colors.textOnPurple,
  },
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
  error: {
    color: colors.destructiveText,
    ...type.body,
  },
  muted: {
    color: colors.textMuted,
    ...type.body,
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
