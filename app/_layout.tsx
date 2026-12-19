import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Stack, useRouter, useSegments, type Href } from 'expo-router';
import * as SystemUI from 'expo-system-ui';
import Feather from '@expo/vector-icons/Feather';
import { PwaBootSplash } from '../components/ui';
import { AuthProvider, useAuth } from '../lib/auth-context';
import { goBack } from '../lib/go-back';
import { colors } from '../lib/theme';
import { PhoneSafeArea } from '../lib/phone-safe-area';
import { EVENT_TASK_ROLES } from '../lib/roles';
import {
  isEventCreateSegment,
  isOverviewSegment,
  isTaskCreateSegment,
  useCurrentRole,
  useRequireExec,
} from '../lib/use-require-exec';
import InactiveScreen from './inactive';

function StackBackButton({ fallback }: { fallback: Href }) {
  return (
    <Pressable
      accessibilityLabel="Go back"
      accessibilityRole="button"
      hitSlop={8}
      onPress={() => goBack(fallback)}
      style={{ marginLeft: 4, padding: 8 }}
    >
      <Feather color={colors.purplePrimary} name="chevron-left" size={24} />
    </Pressable>
  );
}

function RootStack() {
  const { session, ready } = useAuth();
  const { role, checking: roleChecking } = useCurrentRole();
  const segments = useSegments();
  const router = useRouter();
  const onLogin = segments[0] === 'login';
  const onSignup = segments[0] === 'signup';
  const onInactive = segments[0] === 'inactive';
  const onAuthScreen = onLogin || onSignup;
  const isInactive = !!session && !roleChecking && role === 'inactive';
  const routeReady =
    ready &&
    (session
      ? !roleChecking &&
        (isInactive ? onInactive : !onAuthScreen && !onInactive)
      : onAuthScreen);
  const path = segments as string[];
  useRequireExec(!isInactive && isOverviewSegment(path));
  useRequireExec(!isInactive && isEventCreateSegment(path), EVENT_TASK_ROLES);
  useRequireExec(!isInactive && isTaskCreateSegment(path), EVENT_TASK_ROLES);

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!session) {
      if (!onAuthScreen) {
        router.replace('/login');
      }
      return;
    }

    if (roleChecking) {
      return;
    }

    if (role === 'inactive') {
      if (!onInactive) {
        router.replace('/inactive');
      }
    } else if (onAuthScreen || onInactive) {
      router.replace('/');
    }
  }, [session, ready, role, roleChecking, onAuthScreen, onInactive, router]);

  return (
    <View style={styles.root}>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.surfacePage },
          headerTintColor: colors.purplePrimary,
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '500' },
        }}
      >
        <Stack.Screen
          name="login"
          options={{
            title: 'Sign in',
            headerBackVisible: false,
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="signup"
          options={{
            title: 'Create account',
            headerBackVisible: false,
            headerLeft: () => <StackBackButton fallback="/login" />,
          }}
        />
        <Stack.Screen
          name="inactive"
          options={{
            headerShown: false,
            gestureEnabled: false,
          }}
        />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="check-in" options={{ headerShown: false }} />
        <Stack.Screen name="event/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="event/new" options={{ headerShown: false }} />
        <Stack.Screen name="event/edit/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="task/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="task/new" options={{ headerShown: false }} />
        <Stack.Screen name="task/edit/[id]" options={{ headerShown: false }} />
        <Stack.Screen
          name="overview/[userId]"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="profile/edit" options={{ headerShown: false }} />
        <Stack.Screen
          name="profile/sheet"
          options={{
            animation: 'slide_from_bottom',
            contentStyle: { backgroundColor: 'transparent' },
            headerShown: false,
            presentation: 'transparentModal',
          }}
        />
        <Stack.Screen
          name="profile/settings"
          options={{
            title: 'Settings',
            headerBackVisible: false,
            headerLeft: () => <StackBackButton fallback="/profile" />,
          }}
        />
        <Stack.Screen
          name="account/notifications"
          options={{
            title: 'Notifications',
            headerBackVisible: false,
            headerLeft: () => <StackBackButton fallback="/profile/sheet" />,
          }}
        />
        <Stack.Screen
          name="account/privacy"
          options={{
            title: 'Privacy',
            headerBackVisible: false,
            headerLeft: () => <StackBackButton fallback="/profile/sheet" />,
          }}
        />
        <Stack.Screen
          name="support/help"
          options={{
            title: 'Help',
            headerBackVisible: false,
            headerLeft: () => <StackBackButton fallback="/profile/sheet" />,
          }}
        />
        <Stack.Screen
          name="support/handbook"
          options={{
            title: 'Chapter handbook',
            headerBackVisible: false,
            headerLeft: () => <StackBackButton fallback="/profile/sheet" />,
          }}
        />
      </Stack>
      {session && !onAuthScreen && roleChecking ? (
        <View style={styles.gate} />
      ) : null}
      {isInactive && !onInactive ? (
        <View style={styles.gate}>
          <InactiveScreen />
        </View>
      ) : null}
      <PwaBootSplash routeReady={routeReady} skipPreload={isInactive} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  gate: {
    backgroundColor: '#E5E7EB',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 9999,
  },
});

export default function RootLayout() {
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.surfacePage);
  }, []);

  return (
    <PhoneSafeArea>
      <AuthProvider>
        <RootStack />
      </AuthProvider>
    </PhoneSafeArea>
  );
}
