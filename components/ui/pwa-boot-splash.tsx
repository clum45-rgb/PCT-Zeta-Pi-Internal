import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../../lib/auth-context';
import { preloadAppData } from '../../lib/preload-app';
import { colors, radii } from '../../lib/theme';

const BOOT_MS = 2500;
const BOOT_LIMIT_MS = 10_000;
const FADE_MS = 400;

function isStandalonePwa(): boolean {
  if (
    Platform.OS !== 'web' ||
    typeof window === 'undefined' ||
    typeof navigator === 'undefined'
  ) {
    return false;
  }

  const mediaStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return mediaStandalone || iosStandalone;
}

function subscribeStandalone() {
  return () => {};
}

function bootStartedAt(): number {
  if (typeof window === 'undefined') {
    return Date.now();
  }
  const started = (window as Window & { __PCT_BOOT_AT?: number }).__PCT_BOOT_AT;
  return typeof started === 'number' ? started : Date.now();
}

function fadeHtmlSplash() {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.classList.add('pwa-boot-fade');
}

function hideHtmlSplash() {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.classList.remove('pwa-boot', 'pwa-boot-fade');
  document.getElementById('pwa-splash')?.remove();
}

export function PwaBootSplash({
  routeReady,
  skipPreload,
}: {
  routeReady: boolean;
  skipPreload: boolean;
}) {
  const { session, ready, restoreFailed } = useAuth();
  const userId = session?.user.id;
  const email = session?.user.email ?? '';
  const standalone = useSyncExternalStore(
    subscribeStandalone,
    isStandalonePwa,
    () => false
  );
  const [opacity] = useState(() => new Animated.Value(1));
  const [startedAt] = useState(bootStartedAt);
  const [done, setDone] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [preload, setPreload] = useState<{
    userId: string;
    loaded: boolean;
  } | null>(null);
  const visible = standalone && !done;
  const needsPreload = !!userId && !skipPreload;
  const result = needsPreload && preload?.userId === userId ? preload : null;
  const failed = timedOut || restoreFailed || result?.loaded === false;
  const canReveal = routeReady && (!needsPreload || result?.loaded === true);

  useEffect(() => {
    if (!ready || !userId || skipPreload) {
      return;
    }

    let active = true;
    const finish = (loaded: boolean) => {
      if (active) {
        setPreload({ userId, loaded });
      }
    };
    void preloadAppData(userId, email).then(finish, () => finish(false));
    return () => {
      active = false;
    };
  }, [email, ready, skipPreload, userId]);

  useEffect(() => {
    if (!standalone) {
      if (!isStandalonePwa()) {
        hideHtmlSplash();
      }
      return;
    }
    if (done) {
      return;
    }

    if (failed) {
      // The HTML splash sits above React and would intercept Retry.
      hideHtmlSplash();
      return;
    }

    const elapsed = Date.now() - startedAt;
    if (!canReveal) {
      const deadline = setTimeout(
        () => setTimedOut(true),
        Math.max(0, BOOT_LIMIT_MS - elapsed)
      );
      return () => clearTimeout(deadline);
    }

    const timer = setTimeout(
      () => {
        fadeHtmlSplash();
        Animated.timing(opacity, {
          toValue: 0,
          duration: FADE_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }).start(({ finished }) => {
          if (!finished) {
            return;
          }
          hideHtmlSplash();
          setDone(true);
        });
      },
      Math.max(0, BOOT_MS - elapsed)
    );

    return () => {
      clearTimeout(timer);
      opacity.stopAnimation();
    };
  }, [canReveal, done, failed, opacity, standalone, startedAt]);

  if (!visible) {
    return null;
  }

  return (
    <Animated.View style={[styles.screen, { opacity }]}>
      <StatusBar style="light" />
      <Image
        accessibilityLabel="PCT Zeta Pi"
        resizeMode="contain"
        source={require('../../public/icon.png')}
        style={styles.logo}
      />
      {failed ? (
        <View style={styles.message}>
          <Text accessibilityRole="alert" style={styles.messageText}>
            Couldn’t finish loading. Check your connection and try again.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (window.navigator.onLine !== false) {
                window.location.reload();
              }
            }}
            style={styles.retry}
          >
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <ActivityIndicator
          accessibilityLabel="Loading PCT Zeta Pi"
          color={colors.goldAccent}
          size="large"
          style={styles.spinner}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 10000,
  },
  logo: {
    height: 168,
    width: 148,
  },
  spinner: {
    marginTop: 24,
  },
  message: {
    alignItems: 'center',
    gap: 12,
    marginTop: 24,
    maxWidth: 340,
    paddingHorizontal: 24,
  },
  messageText: {
    color: colors.textOnPurple,
    fontSize: 16,
    textAlign: 'center',
  },
  retry: {
    backgroundColor: colors.goldAccent,
    borderRadius: radii.button,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  retryText: {
    color: colors.purpleDark,
    fontWeight: '600',
  },
});
