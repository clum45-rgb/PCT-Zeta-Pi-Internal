import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { colors, radii, type } from '../../lib/theme';

const DISMISSED_KEY = 'pct:pwa-prompt-dismissed';
const SNOOZE_MS = 2 * 24 * 60 * 60 * 1000;

type MobileWebPlatform = 'ios-safari' | 'ios-in-app' | 'android';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

function isStandalone(): boolean {
  const mediaStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return mediaStandalone || iosStandalone;
}

export function detectMobileWebPlatform(
  allowStandalone = false
): MobileWebPlatform | null {
  if (
    Platform.OS !== 'web' ||
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    (!allowStandalone && isStandalone())
  ) {
    return null;
  }

  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) {
    return 'android';
  }

  const isIos =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIos) {
    const isInApp =
      /FBAN|FBAV|Instagram|Slack|Snapchat|Line\/|MicroMessenger/i.test(ua);
    return isInApp ? 'ios-in-app' : 'ios-safari';
  }

  return null;
}

function wasDismissed(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return false;
  }
  try {
    const raw = window.localStorage.getItem(DISMISSED_KEY);
    if (!raw) {
      return false;
    }
    const dismissedAt = Number(raw);
    if (!Number.isFinite(dismissedAt) || dismissedAt < 1e11) {
      return false;
    }
    return Date.now() - dismissedAt < SNOOZE_MS;
  } catch {
    return false;
  }
}

function markDismissed(): void {
  try {
    window.localStorage.setItem(DISMISSED_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions).
  }
}

function Step({ index, children }: { index: number; children: ReactNode }) {
  return (
    <View style={styles.step}>
      <View style={styles.stepBadge}>
        <Text style={styles.stepNumber}>{index}</Text>
      </View>
      <Text style={styles.stepText}>{children}</Text>
    </View>
  );
}

export function PwaInstallModal({
  enabled,
  replay = false,
  onClose,
}: {
  enabled: boolean;
  replay?: boolean;
  onClose?: () => void;
}) {
  const [platform] = useState<MobileWebPlatform | null>(() =>
    detectMobileWebPlatform(replay)
  );
  const [dismissed, setDismissed] = useState(() =>
    replay ? false : wasDismissed()
  );
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return;
    }

    function handleBeforeInstall(event: Event) {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    }

    function handleInstalled() {
      markDismissed();
      setDeferredPrompt(null);
      setDismissed(true);
      onCloseRef.current?.();
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  function dismiss() {
    if (!replay) {
      markDismissed();
      setDismissed(true);
    }
    onClose?.();
  }

  async function handleInstall() {
    if (!deferredPrompt) {
      return;
    }
    const promptEvent = deferredPrompt;
    setDeferredPrompt(null);
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      dismiss();
    }
  }

  if (!enabled || !platform || (!replay && dismissed)) {
    return null;
  }

  const canOneTapInstall = platform === 'android' && deferredPrompt !== null;

  return (
    <Modal animationType="fade" onRequestClose={dismiss} transparent visible>
      <View style={styles.overlay}>
        <Pressable onPress={dismiss} style={styles.backdrop} />
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.iconBadge}>
              <Feather
                color={colors.purplePrimary}
                name="smartphone"
                size={20}
              />
            </View>
            <Text style={styles.heading}>
              Add PCT Zeta Pi to your home screen
            </Text>
            <Pressable
              accessibilityLabel="Dismiss"
              accessibilityRole="button"
              hitSlop={8}
              onPress={dismiss}
              style={styles.close}
            >
              <Feather color={colors.textMuted} name="x" size={20} />
            </Pressable>
          </View>

          <Text style={styles.subtitle}>
            Follow these steps to make PCT Zeta Pi work like a real app:
          </Text>

          {platform === 'ios-safari' ? (
            <View style={styles.steps}>
              <Step index={1}>
                Open the <Text style={styles.bold}>...</Text> in your browser
                toolbar.
              </Step>
              <Step index={2}>
                Click on the <Text style={styles.bold}>Share</Text> button.
              </Step>
              <Step index={3}>
                Click on <Text style={styles.bold}>View More</Text>.
              </Step>
              <Step index={4}>
                Tap <Text style={styles.bold}>Add to Home Screen</Text> at the
                bottom.
              </Step>
              <Step index={4}>
                Name it <Text style={styles.bold}>PCT Zeta Pi</Text>
              </Step>
              <Text style={styles.subtitle}>
                Note: Refer to Help menu in profile to see this again if you
                need!
              </Text>
            </View>
          ) : null}

          {platform === 'ios-in-app' ? (
            <View style={styles.steps}>
              <Step index={1}>
                Open this page in <Text style={styles.bold}>Safari</Text>{' '}
                (in-app browsers can’t add apps to your home screen).
              </Step>
              <Step index={2}>
                Tap the <Text style={styles.bold}>Share</Text> button in
                Safari’s toolbar.
              </Step>
              <Step index={3}>
                Tap <Text style={styles.bold}>Add to Home Screen</Text>, then{' '}
                <Text style={styles.bold}>Add</Text>.
              </Step>
            </View>
          ) : null}

          {platform === 'android' && !canOneTapInstall ? (
            <View style={styles.steps}>
              <Step index={1}>
                Tap the <Text style={styles.bold}>menu</Text> icon (⋮) in the
                top right.
              </Step>
              <Step index={2}>
                Tap <Text style={styles.bold}>Install app</Text> or{' '}
                <Text style={styles.bold}>Add to Home screen</Text>.
              </Step>
              <Step index={3}>
                Tap <Text style={styles.bold}>Install</Text> or{' '}
                <Text style={styles.bold}>Add</Text> to confirm.
              </Step>
            </View>
          ) : null}

          <View style={styles.actions}>
            {canOneTapInstall ? (
              <>
                <Pressable onPress={dismiss} style={styles.secondary}>
                  <Text style={styles.secondaryLabel}>Not now</Text>
                </Pressable>
                <Pressable onPress={handleInstall} style={styles.primary}>
                  <Text style={styles.primaryLabel}>Install app</Text>
                </Pressable>
              </>
            ) : (
              <Pressable onPress={dismiss} style={styles.primary}>
                <Text style={styles.primaryLabel}>Got it</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  backdrop: {
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  card: {
    alignSelf: 'center',
    backgroundColor: colors.surfaceCard,
    borderRadius: radii.card,
    maxWidth: 400,
    padding: 18,
    width: '100%',
    zIndex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  iconBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(46, 32, 101, 0.1)',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  heading: {
    color: colors.textPrimary,
    flex: 1,
    ...type.cardTitle,
    fontSize: 16,
  },
  close: {
    padding: 2,
  },
  subtitle: {
    color: colors.textSecondary,
    ...type.body,
    marginTop: 10,
  },
  steps: {
    gap: 10,
    marginTop: 16,
  },
  step: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
  },
  stepBadge: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: 11,
    height: 22,
    justifyContent: 'center',
    marginTop: 1,
    width: 22,
  },
  stepNumber: {
    color: colors.textOnPurple,
    fontSize: 12,
    fontWeight: '600',
  },
  stepText: {
    color: colors.textPrimary,
    flex: 1,
    ...type.body,
    lineHeight: 20,
  },
  bold: {
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  primary: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    flex: 1,
    paddingVertical: 12,
  },
  primaryLabel: {
    color: colors.textOnPurple,
    fontSize: 15,
    fontWeight: '500',
  },
  secondary: {
    alignItems: 'center',
    borderColor: colors.borderDefault,
    borderRadius: radii.button,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    paddingVertical: 12,
  },
  secondaryLabel: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
});
