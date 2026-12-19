import { useMemo, useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { COMMITTEES } from '../../lib/committees';
import { displayName } from '../../lib/dates';
import { colors, radii, type } from '../../lib/theme';
import type { UserRole } from '../../types';

type RoleFilter = 'all' | UserRole;

const ROLE_FILTERS: { id: RoleFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pledge', label: 'Pledge' },
  { id: 'active', label: 'Active' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'exec', label: 'Exec' },
  { id: 'pledge_ed', label: 'Pledge Ed' },
];

export type MemberSelectorItem = {
  id: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  committee: string | null;
};

type MemberSelectorProps<T extends MemberSelectorItem> = {
  members: T[];
  loading?: boolean;
  error?: string | null;
  showInactiveFilter?: boolean;
  toolbar?: (filtered: T[]) => ReactNode;
  renderMember: (member: T) => ReactNode;
};

export function MemberSelector<T extends MemberSelectorItem>({
  members,
  loading = false,
  error = null,
  showInactiveFilter = false,
  toolbar,
  renderMember,
}: MemberSelectorProps<T>) {
  const [query, setQuery] = useState('');
  const [committee, setCommittee] = useState('all');
  const [role, setRole] = useState<RoleFilter>('all');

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
        {COMMITTEES.map((name) => (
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
        {(showInactiveFilter
          ? [
              ...ROLE_FILTERS,
              { id: 'inactive' as RoleFilter, label: 'Inactive' },
            ]
          : ROLE_FILTERS
        ).map((filter) => (
          <FilterChip
            key={filter.id}
            label={filter.label}
            onPress={() => setRole(filter.id)}
            selected={role === filter.id}
          />
        ))}
      </ScrollView>

      {typeof toolbar === 'function' ? toolbar(filtered) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <Text style={styles.muted}>Loading members…</Text> : null}
      {!loading && !error && filtered.length === 0 ? (
        <Text style={styles.muted}>No members match this filter.</Text>
      ) : null}
      {filtered.map((member) => (
        <View key={member.id}>{renderMember(member)}</View>
      ))}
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
  error: {
    color: colors.destructiveText,
    ...type.body,
  },
  muted: {
    color: colors.textMuted,
    ...type.body,
  },
});
