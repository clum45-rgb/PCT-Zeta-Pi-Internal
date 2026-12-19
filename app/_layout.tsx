import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Stack, useRouter, useSegments, type Href } from 'expo-router';
import * as SystemUI from 'expo-system-ui';
import Feather from '@expo/vector-icons/Feather';
import { AuthProvider, useAuth } from '../lib/auth-context';
import { goBack } from '../lib/go-back';
import { colors } from '../lib/theme';
import { PhoneSafeArea } from '../lib/phone-safe-area';
import {
  CONTENT_MAX_WIDTH,
  FrameWidthProvider,
  useViewport,
} from '../lib/viewport';
import {
  isEventCreateSegment,
  isOverviewSegment,
  isTaskCreateSegment,
  useRequireExec,
} from '../lib/use-require-exec';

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
  const segments = useSegments();
  const router = useRouter();
  const onLogin = segments[0] === 'login';
  const onSignup = segments[0] === 'signup';
  const onAuthScreen = onLogin || onSignup;
  const path = segments as string[];
  useRequireExec(isOverviewSegment(path));
  useRequireExec(isEventCreateSegment(path), ['exec', 'leadership', 'admin']);
  useRequireExec(isTaskCreateSegment(path), ['exec', 'leadership', 'admin']);

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!session && !onAuthScreen) {
      router.replace('/login');
    } else if (session && onAuthScreen) {
      router.replace('/');
    }
  }, [session, ready, onAuthScreen, router]);

  return (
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
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="check-in" options={{ headerShown: false }} />
      <Stack.Screen name="event/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="event/new" options={{ headerShown: false }} />
      <Stack.Screen name="event/edit/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="task/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="task/new" options={{ headerShown: false }} />
      <Stack.Screen name="task/edit/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="overview/[userId]" options={{ headerShown: false }} />
      <Stack.Screen name="profile/edit" options={{ headerShown: false }} />
      <Stack.Screen
        name="account/notifications"
        options={{
          title: 'Notifications',
          headerBackVisible: false,
          headerLeft: () => <StackBackButton fallback="/profile" />,
        }}
      />
      <Stack.Screen
        name="account/privacy"
        options={{
          title: 'Privacy',
          headerBackVisible: false,
          headerLeft: () => <StackBackButton fallback="/profile" />,
        }}
      />
      <Stack.Screen
        name="support/help"
        options={{
          title: 'Help & feedback',
          headerBackVisible: false,
          headerLeft: () => <StackBackButton fallback="/profile" />,
        }}
      />
      <Stack.Screen
        name="support/handbook"
        options={{
          title: 'Chapter handbook',
          headerBackVisible: false,
          headerLeft: () => <StackBackButton fallback="/profile" />,
        }}
      />
    </Stack>
  );
}

function AppFrame({ children }: { children: ReactNode }) {
  const { wide, maxWidth } = useViewport();

  return (
    <View style={styles.frame}>
      <View
        style={[styles.column, wide ? [styles.columnWide, { maxWidth }] : null]}
      >
        {children}
      </View>
    </View>
  );
}

export default function RootLayout() {
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.surfacePage);
  }, []);

  return (
    <PhoneSafeArea>
      <FrameWidthProvider>
        <AuthProvider>
          <AppFrame>
            <RootStack />
          </AppFrame>
        </AuthProvider>
      </FrameWidthProvider>
    </PhoneSafeArea>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: colors.surfacePage,
    flex: 1,
  },
  column: {
    backgroundColor: colors.surfacePage,
    flex: 1,
    width: '100%',
  },
  columnWide: {
    alignSelf: 'center',
    maxWidth: CONTENT_MAX_WIDTH,
  },
});
