import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MemberSection } from '../../components/admin/member-section';
import { BrandHeader } from '../../components/ui';
import {
  formatChapterQuarter,
  resetChapterQuarter,
  type QuarterCode,
} from '../../lib/quarter';
import { useChapterQuarter } from '../../lib/use-chapter-quarter';
import { useProfile } from '../../lib/use-profile';
import { colors, radii, spacing, type } from '../../lib/theme';

const QUARTERS: { code: QuarterCode; label: string }[] = [
  { code: 'AU', label: 'AU' },
  { code: 'WI', label: 'WI' },
  { code: 'SP', label: 'SP' },
];

type Step = 'choose' | 'warn' | 'confirm';

export default function AdminScreen() {
  const { isAdmin, loading } = useProfile();
  const focused = useIsFocused();
  const router = useRouter();

  useEffect(() => {
    if (focused && !loading && !isAdmin) {
      router.replace('/');
    }
  }, [focused, isAdmin, loading, router]);

  if (loading || !isAdmin) {
    return null;
  }

  return <AdminQuarterForm />;
}

function AdminQuarterForm() {
  const { label, reload } = useChapterQuarter();
  const [code, setCode] = useState<QuarterCode>('AU');
  const [year, setYear] = useState('');
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>('choose');
  const [status, setStatus] = useState<string | null>(null);
  const [statusError, setStatusError] = useState(false);
  const [busy, setBusy] = useState(false);

  const parsedYear = Number(year.trim());
  const yearReady =
    /^\d{4}$/.test(year.trim()) && parsedYear >= 2000 && parsedYear <= 2100;
  const nextLabel = yearReady
    ? formatChapterQuarter({ code, year: parsedYear })
    : null;

  async function changeQuarter() {
    if (!yearReady || busy) {
      return;
    }

    setBusy(true);
    setStatus(null);
    setStatusError(false);
    const error = await resetChapterQuarter(code, parsedYear);
    setBusy(false);

    if (error) {
      setStatusError(true);
      setStatus(error);
      return;
    }

    await reload();
    setStep('choose');
    setYear('');
    setStatusError(false);
    setStatus(
      `Quarter is now ${formatChapterQuarter({ code, year: parsedYear })}.`
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <BrandHeader subtitle={label ?? 'No quarter set'} title="Admin" />
      <ScrollView contentContainerStyle={styles.body}>
        <MemberSection />
        {step === 'choose' ? (
          <View style={styles.card}>
            <Text style={styles.label}>Quarter</Text>
            <Pressable
              onPress={() => setOpen((value) => !value)}
              style={styles.dropdown}
            >
              <Text style={styles.dropdownValue}>{code}</Text>
              <Text style={styles.dropdownHint}>
                {open ? 'Close' : 'Choose'}
              </Text>
            </Pressable>
            {open ? (
              <View style={styles.menu}>
                {QUARTERS.map((item) => (
                  <Pressable
                    key={item.code}
                    onPress={() => {
                      setCode(item.code);
                      setOpen(false);
                    }}
                    style={styles.option}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        item.code === code ? styles.optionSelected : null,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <Text style={styles.label}>Year</Text>
            <TextInput
              keyboardType="number-pad"
              maxLength={4}
              onChangeText={setYear}
              placeholder="2026"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              value={year}
            />
            <Pressable
              disabled={!yearReady}
              onPress={() => {
                setStatus(null);
                setStatusError(false);
                setStep('warn');
              }}
              style={[styles.button, !yearReady ? styles.disabled : null]}
            >
              <Text style={styles.buttonText}>Continue</Text>
            </Pressable>
          </View>
        ) : null}

        {step === 'warn' ? (
          <View style={styles.card}>
            <Text style={styles.warning}>
              This will clear out all past events and attendance, and bring all
              users to a clean slate.
            </Text>
            <Text style={styles.helper}>
              Tasks are cleared too. Member accounts stay. The new quarter will
              be {nextLabel}.
            </Text>
            <Pressable onPress={() => setStep('confirm')} style={styles.button}>
              <Text style={styles.buttonText}>I want to continue</Text>
            </Pressable>
            <Pressable
              onPress={() => setStep('choose')}
              style={styles.secondary}
            >
              <Text style={styles.secondaryText}>Go back</Text>
            </Pressable>
          </View>
        ) : null}

        {step === 'confirm' ? (
          <View style={styles.card}>
            <Text style={styles.warning}>
              Change the quarter to {nextLabel} and delete all events,
              attendance, and tasks.
            </Text>
            <Pressable
              disabled={busy}
              onPress={changeQuarter}
              style={[styles.danger, busy ? styles.disabled : null]}
            >
              <Text style={styles.buttonText}>
                {busy ? 'Please wait…' : 'Change the quarter and delete all'}
              </Text>
            </Pressable>
            <Pressable
              disabled={busy}
              onPress={() => setStep('warn')}
              style={styles.secondary}
            >
              <Text style={styles.secondaryText}>Go back</Text>
            </Pressable>
          </View>
        ) : null}

        {status ? (
          <Text
            style={[styles.status, statusError ? styles.statusError : null]}
          >
            {status}
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfacePage,
    flex: 1,
  },
  body: {
    padding: spacing.screen,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    gap: 12,
    padding: spacing.card,
  },
  label: {
    color: colors.textMuted,
    ...type.sectionLabel,
  },
  dropdown: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dropdownValue: {
    color: colors.textPrimary,
    ...type.cardTitle,
  },
  dropdownHint: {
    color: colors.purplePrimary,
    ...type.meta,
  },
  menu: {
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    overflow: 'hidden',
  },
  option: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  optionText: {
    color: colors.textPrimary,
    ...type.body,
  },
  optionSelected: {
    color: colors.purplePrimary,
    fontWeight: '500',
  },
  input: {
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    color: colors.textPrimary,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  warning: {
    color: colors.textPrimary,
    ...type.body,
  },
  helper: {
    color: colors.textSecondary,
    ...type.meta,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    paddingVertical: 12,
  },
  danger: {
    alignItems: 'center',
    backgroundColor: colors.destructiveAction,
    borderRadius: radii.button,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  disabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: colors.textOnPurple,
    fontWeight: '500',
    textAlign: 'center',
  },
  secondary: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryText: {
    color: colors.purplePrimary,
    fontWeight: '500',
  },
  status: {
    color: colors.textSecondary,
    ...type.body,
    marginTop: 16,
  },
  statusError: {
    color: colors.destructiveText,
  },
});
