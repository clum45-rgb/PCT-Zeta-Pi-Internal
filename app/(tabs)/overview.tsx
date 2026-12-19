import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Feather from '@expo/vector-icons/Feather';
import {
  AttendanceFilterChips,
  OverviewMemberRow,
} from '../../components/attendance';
import { BrandHeader } from '../../components/ui';
import { useAttendanceOverview } from '../../lib/use-attendance-overview';
import { useChapterQuarter } from '../../lib/use-chapter-quarter';
import { useRequireExec } from '../../lib/use-require-exec';
import { colors, radii, spacing, type } from '../../lib/theme';

export default function OverviewScreen() {
  const focused = useIsFocused();
  const { allowed, checking } = useRequireExec(focused);

  if (checking || !allowed) {
    return null;
  }

  return <OverviewContent />;
}

function OverviewContent() {
  const { label: quarterLabel } = useChapterQuarter();
  const { members, query, setQuery, filter, setFilter, loading, error } =
    useAttendanceOverview();
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <BrandHeader
        right={
          quarterLabel ? (
            <View style={styles.quarter}>
              <Text style={styles.quarterText}>{quarterLabel}</Text>
            </View>
          ) : null
        }
        title="Overview"
      />
      <View style={styles.controls}>
        <View style={styles.search}>
          <Feather color={colors.textMuted} name="search" size={16} />
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={setQuery}
            placeholder="Search members"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            value={query}
          />
        </View>
        <AttendanceFilterChips
          onChange={setFilter}
          showPledgeFilter
          value={filter}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        contentContainerStyle={styles.list}
        data={members}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={styles.muted}>
            {loading ? 'Loading members…' : 'No members match this filter.'}
          </Text>
        }
        renderItem={({ item }) => (
          <OverviewMemberRow
            member={item}
            onPress={() =>
              router.push({
                pathname: '/overview/[userId]',
                params: { userId: item.id },
              })
            }
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfacePage,
    flex: 1,
  },
  quarter: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radii.chip,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  quarterText: {
    color: colors.textOnPurple,
    fontSize: 14,
    fontWeight: '600',
  },
  controls: {
    gap: 12,
    paddingHorizontal: spacing.screen,
    paddingTop: 16,
  },
  search: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
  },
  input: {
    color: colors.textPrimary,
    flex: 1,
    ...type.body,
    paddingVertical: 10,
  },
  list: {
    paddingBottom: 32,
    paddingHorizontal: spacing.screen,
    paddingTop: 16,
  },
  muted: {
    color: colors.textMuted,
    ...type.body,
    paddingVertical: 8,
  },
  error: {
    color: colors.destructiveText,
    ...type.body,
    paddingHorizontal: spacing.screen,
    paddingTop: 12,
  },
});
