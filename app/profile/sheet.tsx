import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useFocusEffect, useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { EditAvatar, SettingsGroup } from '../../components/profile';
import { useAuth } from '../../lib/auth-context';
import { initialsFromNames } from '../../lib/dates';
import { goBack } from '../../lib/go-back';
import {
  pickProfilePhoto,
  removeProfilePhoto,
  uploadProfilePhoto,
} from '../../lib/photos';
import { fetchPledgeDisciplineCounts } from '../../lib/pledge-discipline';
import {
  getProfileChanges,
  makeProfileDraft,
  PROFILE_TEXT_FIELDS,
  saveProfileDetails,
} from '../../lib/profile-details';
import { canEditRoleTitle, formatRole } from '../../lib/roles';
import { supabase } from '../../lib/supabase';
import { colors, radii, spacing, type } from '../../lib/theme';
import { useChapterQuarter } from '../../lib/use-chapter-quarter';
import { useMemberAttendance } from '../../lib/use-member-attendance';
import { useProfile } from '../../lib/use-profile';
import type { User } from '../../types';

type SaveStatus = { text: string; error?: boolean };
type PhotoDraft = { uri: string; uploadedUrl?: string };

export default function ProfileSheetScreen() {
  const { ready, session } = useAuth();
  const { user, loading } = useProfile();

  if (!ready || !session) {
    return null;
  }

  if (user?.id !== session.user.id) {
    return (
      <ProfileSheet onClose={() => goBack('/')}>
        <Text style={styles.state}>
          {loading ? 'Loading profile…' : 'Profile unavailable.'}
        </Text>
      </ProfileSheet>
    );
  }

  return <ProfileSheetForm key={user.id} user={user} />;
}

function ProfileSheetForm({ user }: { user: User }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { label: quarterLabel } = useChapterQuarter();
  const { member } = useMemberAttendance(user.id);
  const attendance = member?.id === user.id ? member : null;
  const isPledge = user.role === 'pledge';
  const [initial, setInitial] = useState(() => makeProfileDraft(user));
  const [draft, setDraft] = useState(initial);
  const [avatarUrl, setAvatarUrl] = useState(user.avatar_url);
  const [photo, setPhoto] = useState<PhotoDraft | null>(null);
  const [status, setStatus] = useState<SaveStatus | null>(null);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const pickingRef = useRef(false);
  const changes = getProfileChanges(initial, draft, user.role);
  const hasChanges = Boolean(photo) || Object.keys(changes).length > 0;

  function close() {
    if (!savingRef.current) {
      goBack('/');
    }
  }

  async function changePhoto() {
    if (pickingRef.current || savingRef.current) {
      return;
    }
    pickingRef.current = true;
    try {
      const uri = await pickProfilePhoto();
      if (uri) {
        setPhoto({ uri });
        setStatus(null);
      }
    } catch {
      setStatus({ text: 'Could not open your photos.', error: true });
    } finally {
      pickingRef.current = false;
    }
  }

  async function save() {
    if (!hasChanges || savingRef.current || pickingRef.current) {
      return;
    }
    if (changes.first_name === '' || changes.last_name === '') {
      setStatus({ text: 'First and last names cannot be blank.', error: true });
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setStatus(null);
    try {
      let nextAvatarUrl = avatarUrl;
      if (photo) {
        const uploaded = photo.uploadedUrl
          ? { url: photo.uploadedUrl, error: null }
          : await uploadProfilePhoto(user.id, photo.uri);
        if (!uploaded.url || uploaded.error) {
          setStatus({
            text: uploaded.error ?? 'Could not upload the photo.',
            error: true,
          });
          return;
        }
        nextAvatarUrl = uploaded.url;
        setPhoto({ ...photo, uploadedUrl: uploaded.url });
      }

      const error = await saveProfileDetails(user.id, {
        ...changes,
        ...(photo ? { avatar_url: nextAvatarUrl } : {}),
      });
      if (error) {
        setStatus({ text: error, error: true });
        return;
      }
      if (nextAvatarUrl !== avatarUrl) {
        void removeProfilePhoto(user.id, avatarUrl);
        setAvatarUrl(nextAvatarUrl);
      }
      setInitial(draft);
      setPhoto(null);
      setStatus({ text: 'Saved.' });
    } catch {
      setStatus({
        text: 'Could not save your profile. Try again.',
        error: true,
      });
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function field({
    key,
    label,
    maxLength,
  }: (typeof PROFILE_TEXT_FIELDS)[number]) {
    const isName = key === 'first_name' || key === 'last_name';
    return (
      <View
        key={key}
        style={[
          isName ? styles.nameField : styles.infoRow,
          !isName && key !== PROFILE_TEXT_FIELDS.at(-1)?.key && styles.divider,
        ]}
      >
        <Text style={isName ? styles.label : styles.rowLabel}>{label}</Text>
        <TextInput
          accessibilityLabel={label}
          autoCapitalize={key === 'role_title' ? 'sentences' : 'words'}
          editable={!saving}
          maxLength={maxLength}
          onChangeText={(text) => {
            setDraft((current) => ({ ...current, [key]: text }));
            setStatus(null);
          }}
          placeholder="—"
          placeholderTextColor={colors.textMuted}
          style={isName ? styles.input : styles.rowInput}
          textContentType={
            key === 'first_name'
              ? 'givenName'
              : key === 'last_name'
                ? 'familyName'
                : undefined
          }
          value={draft[key]}
        />
      </View>
    );
  }

  const saveButton = (
    <Pressable
      accessibilityRole="button"
      disabled={!hasChanges || saving}
      onPress={save}
      style={[styles.save, (!hasChanges || saving) && styles.disabled]}
    >
      <Text style={styles.saveLabel}>{saving ? 'Saving…' : 'Save'}</Text>
    </Pressable>
  );

  return (
    <ProfileSheet onClose={close} action={saveButton} closingDisabled={saving}>
      {status ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.status, status.error && styles.error]}
        >
          {status.text}
        </Text>
      ) : null}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingBottom: spacing.screen + insets.bottom,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <EditAvatar
          disabled={saving}
          initials={initialsFromNames(draft.first_name, draft.last_name)}
          onChangePhoto={changePhoto}
          photoUri={photo?.uri ?? avatarUrl}
        />
        <View style={styles.names}>
          {PROFILE_TEXT_FIELDS.slice(0, 2).map(field)}
        </View>
        <View style={[styles.info, styles.infoCard]}>
          <View style={[styles.infoRow, styles.divider]}>
            <Text style={styles.rowLabel}>Role</Text>
            <View style={styles.rowValue}>
              <Text style={styles.value}>{formatRole(user.role)}</Text>
              <Feather color={colors.textMuted} name="lock" size={16} />
            </View>
          </View>
          {canEditRoleTitle(user.role) ? field(PROFILE_TEXT_FIELDS[2]) : null}
          <View style={[styles.infoRow, styles.divider]}>
            <Text style={styles.rowLabel}>Committee</Text>
            <View style={styles.rowValue}>
              <Text style={styles.value}>{user.committee?.trim() || '—'}</Text>
              <Feather color={colors.textMuted} name="lock" size={16} />
            </View>
          </View>
          {PROFILE_TEXT_FIELDS.slice(3).map(field)}
        </View>
        <View style={styles.summary}>
          <Text accessibilityRole="header" style={styles.sectionLabel}>
            {quarterLabel ??
              (isPledge ? 'Attendance & discipline' : 'Attendance')}
          </Text>
          <View style={styles.infoCard}>
            {isPledge ? <PledgeSummary pledgeId={user.id} /> : null}
            <CountRow
              divider
              label="Unexcused absences"
              value={attendance?.unexcusedAbsent}
            />
            <CountRow
              label="Unexcused lates"
              value={attendance?.unexcusedLate}
            />
          </View>
        </View>
        <SettingsGroup
          title="Account & support"
          rows={[
            ...(isPledge
              ? [
                  {
                    icon: 'clipboard' as const,
                    label: 'Strikes & warnings',
                    onPress: () =>
                      router.push({
                        pathname: '/profile',
                        params: { tab: 'pledge' },
                      }),
                  },
                ]
              : []),
            {
              icon: 'bell',
              label: 'Notifications',
              onPress: () => router.push('/account/notifications'),
            },
            {
              icon: 'help-circle',
              label: 'Help',
              onPress: () => router.push('/support/help'),
            },
            {
              icon: 'file-text',
              label: 'Chapter handbook',
              onPress: () => router.push('/support/handbook'),
            },
          ]}
        />
        <Pressable
          accessibilityRole="button"
          disabled={saving}
          onPress={() => supabase.auth.signOut()}
          style={styles.signOut}
        >
          <Feather color={colors.destructiveText} name="log-out" size={16} />
          <Text style={styles.signOutLabel}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </ProfileSheet>
  );
}

function PledgeSummary({ pledgeId }: { pledgeId: string }) {
  const [counts, setCounts] = useState<Awaited<
    ReturnType<typeof fetchPledgeDisciplineCounts>
  > | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void fetchPledgeDisciplineCounts(pledgeId).then((next) => {
        if (active) {
          setCounts(next);
        }
      });
      return () => {
        active = false;
      };
    }, [pledgeId])
  );

  return (
    <>
      <CountRow divider label="Strikes" value={counts?.strike} />
      <CountRow divider label="Warnings" value={counts?.warning} />
    </>
  );
}

function CountRow({
  divider = false,
  label,
  value,
}: {
  divider?: boolean;
  label: string;
  value?: number | null;
}) {
  return (
    <View style={[styles.infoRow, divider && styles.divider]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.value}>{value ?? '—'}</Text>
    </View>
  );
}

function ProfileSheet({
  onClose,
  action,
  children,
  closingDisabled = false,
}: {
  onClose: () => void;
  action?: ReactNode;
  children: ReactNode;
  closingDisabled?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const focused = useIsFocused();
  const [slide] = useState(
    () => new Animated.Value(Platform.OS === 'web' ? 1 : 0)
  );

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      slide.setValue(0);
      return;
    }
    const animation = Animated.timing(slide, {
      toValue: 0,
      duration: 230,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [slide]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !focused || closingDisabled) {
      return;
    }
    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        onClose();
      }
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [closingDisabled, focused, onClose]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.overlay, { paddingTop: Math.max(32, insets.top + 8) }]}
    >
      <StatusBar style="dark" />
      <Pressable
        accessible={false}
        tabIndex={-1}
        disabled={closingDisabled}
        onPress={onClose}
        style={styles.backdrop}
      />
      <Animated.View
        accessibilityLabel="Profile"
        accessibilityViewIsModal
        aria-modal
        role="dialog"
        style={[
          styles.sheet,
          {
            transform: [
              {
                translateY: slide.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, height],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.handle} />
        <View style={styles.toolbar}>
          <Pressable
            accessibilityLabel="Close profile"
            accessibilityRole="button"
            disabled={closingDisabled}
            onPress={onClose}
            style={styles.close}
          >
            <Feather color={colors.textPrimary} name="x" size={22} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>
            Profile
          </Text>
          {action ?? <View style={styles.close} />}
        </View>
        {children}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center' },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(17, 24, 39, 0.5)',
  },
  sheet: {
    backgroundColor: colors.surfacePage,
    borderTopLeftRadius: radii.banner,
    borderTopRightRadius: radii.banner,
    flex: 1,
    maxWidth: 560,
    overflow: 'hidden',
    width: '100%',
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: colors.borderDefault,
    borderRadius: 2,
    height: 4,
    marginTop: 8,
    width: 36,
  },
  toolbar: {
    alignItems: 'center',
    borderBottomColor: colors.borderDefault,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: spacing.screen,
    paddingVertical: 6,
  },
  close: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
  },
  title: { color: colors.textPrimary, flex: 1, ...type.screenTitle },
  save: {
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  saveLabel: { color: colors.textOnPurple, ...type.body },
  disabled: { opacity: 0.5 },
  scroll: { flex: 1 },
  names: { flexDirection: 'row', gap: 10, paddingHorizontal: spacing.screen },
  info: {
    marginHorizontal: spacing.screen,
    marginTop: 16,
  },
  infoCard: {
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
  },
  summary: {
    marginHorizontal: spacing.screen,
    marginTop: spacing.section,
  },
  sectionLabel: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 8,
  },
  nameField: { flex: 1, gap: 6, minWidth: 0 },
  label: { color: colors.textMuted, ...type.sectionLabel },
  input: {
    backgroundColor: colors.surfaceCardAlt,
    borderRadius: radii.input,
    color: colors.textPrimary,
    ...type.body,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: spacing.card,
    paddingVertical: 2,
  },
  divider: {
    borderBottomColor: colors.borderDefault,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: {
    color: colors.textSecondary,
    ...type.body,
    width: '42%',
  },
  rowInput: {
    color: colors.textPrimary,
    ...type.body,
    flex: 1,
    minHeight: 44,
    minWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: 8,
    textAlign: 'left',
  },
  rowValue: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    minWidth: 0,
    paddingVertical: 8,
  },
  value: {
    color: colors.textPrimary,
    ...type.body,
    flex: 1,
    textAlign: 'left',
  },
  state: { color: colors.textMuted, ...type.body, padding: spacing.screen },
  status: {
    color: colors.successText,
    ...type.body,
    paddingHorizontal: spacing.screen,
    paddingTop: 8,
  },
  error: { color: colors.destructiveText },
  signOut: {
    alignItems: 'center',
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginHorizontal: spacing.screen,
    marginTop: 16,
    paddingVertical: 14,
  },
  signOutLabel: { color: colors.destructiveText, ...type.body },
});
