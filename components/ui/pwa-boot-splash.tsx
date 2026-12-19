import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../../lib/auth-context';
import { preloadAppData } from '../../lib/preload-app';
import { colors } from '../../lib/theme';

const BOOT_MS = 2500;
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

export function PwaBootSplash() {
  const { session, ready } = useAuth();
  const standalone = useSyncExternalStore(
    subscribeStandalone,
    isStandalonePwa,
    () => false
  );
  const [opacity] = useState(() => new Animated.Value(1));
  const [done, setDone] = useState(false);
  const visible = standalone && !done;

  useEffect(() => {
    if (!standalone) {
      hideHtmlSplash();
      return;
    }

    if (ready && session?.user.id) {
      void preloadAppData(session.user.id, session.user.email ?? '');
    }
  }, [ready, session, standalone]);

  useEffect(() => {
    if (!standalone) {
      return;
    }

    const remaining = Math.max(0, BOOT_MS - (Date.now() - bootStartedAt()));
    const timer = setTimeout(() => {
      fadeHtmlSplash();
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) {
          return;
        }
        hideHtmlSplash();
        setDone(true);
      });
    }, remaining);

    return () => {
      clearTimeout(timer);
      opacity.stopAnimation();
    };
  }, [opacity, standalone]);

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
      <ActivityIndicator
        color={colors.goldAccent}
        size="large"
        style={styles.spinner}
      />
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
});
