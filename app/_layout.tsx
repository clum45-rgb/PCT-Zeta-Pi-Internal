import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../lib/auth-context';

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
    <Stack>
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
