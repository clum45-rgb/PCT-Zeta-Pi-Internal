import { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { formatPickerDate } from '../../lib/dates';
import {
  fetchPledgeDiscipline,
  issuePledgeDiscipline,
  MAX_DISCIPLINE_REASON_LENGTH,
  type DisciplineKind,
  type DisciplineRecord,
} from '../../lib/pledge-discipline';
import { colors, radii, spacing, type } from '../../lib/theme';

const LABELS: Record<DisciplineKind, string> = {
  warning: 'Warning',
  strike: 'Strike',
};
const KINDS: DisciplineKind[] = ['warning', 'strike'];

export function PledgeDisciplineSection({
  pledgeId,
  canIssue = false,
}: {
  pledgeId: string;
  canIssue?: boolean;
}) {
  const [records, setRecords] = useState<DisciplineRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [readError, setReadError] = useState<string | null>(null);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [kind, setKind] = useState<DisciplineKind | null>(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const revision = useRef(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const readRevision = revision.current;
      setLoading(true);
      void fetchPledgeDiscipline(pledgeId).then(({ data, error }) => {
        if (!active) {
          return;
        }
        if (readRevision === revision.current) {
          setRecords(data);
          setReadError(error);
        }
        setLoading(false);
      });

      return () => {
        active = false;
      };
    }, [pledgeId])
  );

  async function submit() {
    if (!canIssue || !kind || savingRef.current) {
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setIssueError(null);
    const { data, error } = await issuePledgeDiscipline(pledgeId, kind, reason);
    savingRef.current = false;
    setSaving(false);

    if (error || !data) {
      setIssueError(error ?? 'Could not save this record.');
      return;
    }

    revision.current += 1;
    setRecords((previous) => [
      data,
      ...previous.filter((record) => record.id !== data.id),
    ]);
    setKind(null);
    setReason('');
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        Strikes and warnings
      </Text>
      {canIssue ? (
        <View style={styles.form}>
          <View style={styles.options}>
            {KINDS.map((option) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: kind === option }}
                disabled={saving}
                key={option}
                onPress={() => setKind(option)}
                style={[styles.option, kind === option && styles.selected]}
              >
                <Text style={styles.optionText}>{LABELS[option]}</Text>
              </Pressable>
            ))}
          </View>
          {kind ? (
            <>
              <TextInput
                accessibilityLabel="Reason (optional)"
                editable={!saving}
                maxLength={MAX_DISCIPLINE_REASON_LENGTH}
                multiline
                onChangeText={setReason}
                placeholder="Reason (optional)"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
                value={reason}
              />
              <Pressable
                accessibilityRole="button"
                disabled={saving}
                onPress={submit}
                style={[styles.submit, saving && styles.disabled]}
              >
                <Text style={styles.submitText}>
                  {saving ? 'Saving…' : `Issue ${kind}`}
                </Text>
              </Pressable>
            </>
          ) : null}
          {issueError ? <Text style={styles.error}>{issueError}</Text> : null}
        </View>
      ) : null}
      {readError ? <Text style={styles.error}>{readError}</Text> : null}
      {records.length === 0 && !readError ? (
        <Text style={styles.meta}>
          {loading ? 'Loading…' : 'No strikes or warnings.'}
        </Text>
      ) : null}
      {records.map((record) => (
        <View key={record.id} style={styles.record}>
          <View style={styles.recordHeading}>
            <Text
              style={[
                styles.recordKind,
                record.kind === 'strike' ? styles.strike : styles.warning,
              ]}
            >
              {LABELS[record.kind]}
            </Text>
            <Text style={styles.meta}>
              {formatPickerDate(new Date(record.created_at))}
            </Text>
          </View>
          {record.reason ? (
            <Text style={styles.reason}>{record.reason}</Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    gap: 12,
    marginTop: 16,
    padding: spacing.card,
  },
  heading: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  form: {
    gap: 8,
  },
  options: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    backgroundColor: colors.surfaceCardAlt,
    borderColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  selected: {
    borderColor: colors.purplePrimary,
  },
  optionText: {
    color: colors.purplePrimary,
    ...type.body,
  },
  input: {
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    color: colors.textPrimary,
    ...type.body,
    minHeight: 64,
    padding: 10,
    textAlignVertical: 'top',
  },
  submit: {
    alignSelf: 'flex-start',
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  submitText: {
    color: colors.textOnPurple,
    ...type.body,
  },
  disabled: {
    opacity: 0.5,
  },
  record: {
    borderTopColor: colors.borderDefault,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 4,
    paddingTop: 8,
  },
  recordHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  recordKind: {
    ...type.body,
    fontWeight: '600',
  },
  strike: {
    color: colors.destructiveText,
  },
  warning: {
    color: colors.warningText,
  },
  reason: {
    color: colors.textPrimary,
    ...type.body,
  },
  meta: {
    color: colors.textMuted,
    ...type.meta,
  },
  error: {
    color: colors.destructiveText,
    ...type.meta,
  },
});
