import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../lib/auth-context';
import { colors } from '../lib/theme';
import {
  isEventCreateSegment,
  isOverviewSegment,
  isTaskCreateSegment,
  useRequireExec,
} from '../lib/use-require-exec';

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
      <Stack.Screen name="signup" options={{ title: 'Create account' }} />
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
        options={{ title: 'Notifications' }}
      />
      <Stack.Screen name="account/privacy" options={{ title: 'Privacy' }} />
      <Stack.Screen
        name="support/help"
        options={{ title: 'Help & feedback' }}
      />
      <Stack.Screen
        name="support/handbook"
        options={{ title: 'Chapter handbook' }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootStack />
    </AuthProvider>
  );
}
