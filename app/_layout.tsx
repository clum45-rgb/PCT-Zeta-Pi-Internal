import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../lib/auth-context';
import { colors } from '../lib/theme';

const screenOptions = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.text,
  headerTitleStyle: { color: colors.text },
  contentStyle: { backgroundColor: colors.primary },
};

function RootStack() {
  const { session, ready } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const onLogin = segments[0] === 'login';

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!session && !onLogin) {
      router.replace('/login');
    } else if (session && onLogin) {
      router.replace('/');
    }
  }, [session, ready, onLogin, router]);

  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Screen
        name="login"
        options={{
          title: 'Sign in',
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen name="index" options={{ title: 'Events' }} />
      <Stack.Screen name="check-in" options={{ title: 'QR Check-In' }} />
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
