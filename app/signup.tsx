import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { PasswordField } from '../components/ui/password-field';
import { ALLOWED_EMAIL_DOMAIN, isAllowedEmail } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { colors, radii, type } from '../lib/theme';
import { ensureUserProfile } from '../lib/users';

export default function SignupScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSignup() {
    const trimmedEmail = email.trim().toLowerCase();

    if (!isAllowedEmail(trimmedEmail)) {
      setStatus(`Use a @${ALLOWED_EMAIL_DOMAIN} email.`);
      return;
    }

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

    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
    });

    if (error) {
      setBusy(false);
      setStatus(error.message);
      return;
    }

    if (data.session && data.user) {
      const profileError = await ensureUserProfile(data.user);
      if (profileError) {
        setBusy(false);
        setStatus(profileError);
        return;
      }
    }

    setBusy(false);

    if (!data.session) {
      setStatus('Account created. Confirm your email, then sign in.');
    }
  }

  return (
    <View style={styles.container}>
      <Image
        accessibilityLabel="PCT Zeta Pi"
        source={require('../public/icon.png')}
        style={styles.logo}
      />
      <Text style={styles.title}>PCT Zeta Pi</Text>
      <Text style={styles.subtitle}>
        Create an account with your @{ALLOWED_EMAIL_DOMAIN} email.
      </Text>
      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        onChangeText={setEmail}
        placeholder={`netid@${ALLOWED_EMAIL_DOMAIN}`}
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        value={email}
      />
      <PasswordField
        autoComplete="new-password"
        onChangeText={setPassword}
        placeholder="Password"
        value={password}
      />
      <PasswordField
        autoComplete="new-password"
        onChangeText={setConfirmPassword}
        placeholder="Confirm password"
        value={confirmPassword}
      />
      <TextInput
        autoCapitalize="none"
        onChangeText={setAccessKey}
        placeholder="Access key (optional)"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        value={accessKey}
      />
      {status ? <Text style={styles.status}>{status}</Text> : null}
      <Pressable disabled={busy} onPress={handleSignup} style={styles.button}>
        <Text style={styles.buttonText}>
          {busy ? 'Please wait…' : 'Create account'}
        </Text>
      </Pressable>
      <Text style={styles.loginPrompt}>
        Already have an account?{' '}
        <Text
          accessibilityRole="link"
          onPress={() => router.replace('/login')}
          style={styles.loginLink}
        >
          Log In
        </Text>
      </Text>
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
  input: {
    backgroundColor: colors.surfaceCard,
    borderColor: colors.borderDefault,
    borderRadius: radii.input,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.textPrimary,
    paddingHorizontal: 14,
    paddingVertical: 12,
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
  loginPrompt: {
    color: colors.textSecondary,
    ...type.body,
    textAlign: 'center',
  },
  loginLink: {
    color: colors.purplePrimary,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
});
