import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Avatar, BrandHeader } from '../../components/ui';
import {
  dedupeFetch,
  getCached,
  isCacheFresh,
  setCached,
  subscribeCache,
} from '../../lib/cache';
import { displayName, initialsFromNames } from '../../lib/dates';
import { cardShadow, colors, radii, spacing, type } from '../../lib/theme';
import { useProfile } from '../../lib/use-profile';
import { fetchAdminMembers, type AdminMember } from '../../lib/users';
import type { UserRole } from '../../types';

const MEMBERS_CACHE_KEY = 'admin:members';

const ROLE_SECTIONS: { role: Exclude<UserRole, 'admin'>; label: string }[] = [
  { role: 'exec', label: 'Executive Board' },
  { role: 'pledge_ed', label: 'Pledge Ed' },
  { role: 'leadership', label: 'Leadership' },
  { role: 'active', label: 'Actives' },
  { role: 'pledge', label: 'Pledges' },
  { role: 'inactive', label: 'Inactive' },
];

export default function PeopleScreen() {
  const { isExec, loading: profileLoading } = useProfile();
  const focused = useIsFocused();
  const router = useRouter();
  const [members, setMembers] = useState<AdminMember[]>(
    () => getCached<AdminMember[]>(MEMBERS_CACHE_KEY) ?? []
  );
  const [loading, setLoading] = useState(
    () => getCached<AdminMember[]>(MEMBERS_CACHE_KEY) === undefined
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (focused && !profileLoading && isExec) {
      router.replace('/overview');
    }
  }, [focused, isExec, profileLoading, router]);

  useEffect(() => {
    return subscribeCache(MEMBERS_CACHE_KEY, () => {
      const next = getCached<AdminMember[]>(MEMBERS_CACHE_KEY);
      if (next) {
        setMembers(next);
        setLoading(false);
      }
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (profileLoading || isExec) {
        return;
      }

      let cancelled = false;

      async function load() {
        const cached = getCached<AdminMember[]>(MEMBERS_CACHE_KEY);
        if (cached) {
          setMembers(cached);
          setLoading(false);
          if (isCacheFresh(MEMBERS_CACHE_KEY)) {
            return;
          }
        } else {
          setLoading(true);
        }

        const result = await dedupeFetch(MEMBERS_CACHE_KEY, async () => {
          const fetched = await fetchAdminMembers();
          if (!fetched.error) {
            setCached(MEMBERS_CACHE_KEY, fetched.data);
          }
          return fetched;
        });

        if (cancelled) {
          return;
        }
        if (!result.error || !getCached<AdminMember[]>(MEMBERS_CACHE_KEY)) {
          setMembers(result.data);
        }
        setError(result.error);
        setLoading(false);
      }

      void load();
      return () => {
        cancelled = true;
      };
    }, [isExec, profileLoading])
  );

  const sections = useMemo(
    () =>
      ROLE_SECTIONS.map((section) => ({
        ...section,
        members: members.filter((member) => member.role === section.role),
      })).filter((section) => section.members.length > 0),
    [members]
  );

  if (profileLoading || isExec) {
    return null;
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <BrandHeader title="People" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {loading && sections.length === 0 ? (
          <Text style={styles.muted}>Loading members…</Text>
        ) : null}
        {!loading && !error && sections.length === 0 ? (
          <Text style={styles.muted}>No members found.</Text>
        ) : null}
        {sections.map((section) => (
          <View key={section.role} style={styles.section}>
            <Text style={styles.sectionLabel}>{section.label}</Text>
            <View style={styles.card}>
              {section.members.map((member, index) => (
                <View
                  key={member.id}
                  style={[
                    styles.row,
                    index < section.members.length - 1
                      ? styles.rowDivider
                      : null,
                  ]}
                >
                  <Avatar
                    imageUri={member.avatar_url}
                    initials={initialsFromNames(
                      member.first_name,
                      member.last_name
                    )}
                    size={40}
                  />
                  <Text numberOfLines={1} style={styles.name}>
                    {displayName(member.first_name, member.last_name)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfacePage,
    flex: 1,
  },
  content: {
    gap: 20,
    padding: spacing.screen,
    paddingBottom: 32,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    color: colors.textMuted,
    ...type.sectionLabel,
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    ...cardShadow,
    overflow: 'hidden',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: spacing.card,
    paddingVertical: 12,
  },
  rowDivider: {
    borderBottomColor: colors.borderDefault,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  name: {
    color: colors.textPrimary,
    flex: 1,
    ...type.cardTitle,
  },
  muted: {
    color: colors.textMuted,
    ...type.body,
    paddingVertical: 8,
  },
  error: {
    color: colors.destructiveText,
    ...type.body,
  },
});
