import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PasswordField } from '../components/ui/password-field';
import { useAuth } from '../lib/auth-context';
import { supabase } from '../lib/supabase';
import { colors, radii, type } from '../lib/theme';
import { ensureUserProfile } from '../lib/users';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { session, recovering, completePasswordRecovery } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const canReset = !!session && recovering;

  async function handleReset() {
    if (password.length < 6) {
      setStatus('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setStatus('Passwords do not match.');
      return;
    }

    setBusy(true);
    setStatus(null);

    const { data, error } = await supabase.auth.updateUser({ password });

    if (error) {
      setBusy(false);
      setStatus(error.message);
      return;
    }

    if (data.user) {
      const profileError = await ensureUserProfile(data.user);
      if (profileError) {
        setBusy(false);
        setStatus(profileError);
        return;
      }
    }

    completePasswordRecovery();
    setBusy(false);
  }

  return (
    <View style={styles.container}>
      <Image
        accessibilityLabel="PCT Zeta Pi"
        source={require('../public/icon.png')}
        style={styles.logo}
      />
      <Text style={styles.title}>PCT Zeta Pi</Text>
      {canReset ? (
        <>
          <Text style={styles.subtitle}>Choose a new password.</Text>
          <PasswordField
            autoComplete="new-password"
            onChangeText={setPassword}
            placeholder="New password"
            value={password}
          />
          <PasswordField
            autoComplete="new-password"
            onChangeText={setConfirmPassword}
            placeholder="Confirm password"
            value={confirmPassword}
          />
          {status ? <Text style={styles.status}>{status}</Text> : null}
          <Pressable
            disabled={busy}
            onPress={handleReset}
            style={styles.button}
          >
            <Text style={styles.buttonText}>
              {busy ? 'Please wait…' : 'Update password'}
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.subtitle}>
            This reset link is invalid or has expired.
          </Text>
          <Pressable
            onPress={() => router.replace('/forgot-password')}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Send a new link</Text>
          </Pressable>
          <Pressable
            onPress={() => router.replace('/login')}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>Back to sign in</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfacePage,
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: 16,
  },
  logo: {
    alignSelf: 'center',
    height: 112,
    marginBottom: 4,
    width: 98,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '500',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textSecondary,
    ...type.body,
    marginBottom: 8,
    textAlign: 'center',
  },
  status: {
    color: colors.destructiveText,
    ...type.meta,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    paddingVertical: 12,
  },
  buttonText: {
    color: colors.textOnPurple,
    fontWeight: '500',
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryButtonText: {
    color: colors.purplePrimary,
    fontWeight: '500',
  },
});
