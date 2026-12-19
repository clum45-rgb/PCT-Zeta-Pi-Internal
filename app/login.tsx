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

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [passwordFailed, setPasswordFailed] = useState(false);

  async function handleSignIn() {
    const trimmedEmail = email.trim().toLowerCase();

    if (!isAllowedEmail(trimmedEmail)) {
      setStatus(`Use a @${ALLOWED_EMAIL_DOMAIN} email.`);
      return;
    }

    if (password.length < 6) {
      setStatus('Password must be at least 6 characters.');
      return;
    }

    setBusy(true);
    setStatus(null);
    setPasswordFailed(false);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (error) {
      setBusy(false);
      setStatus(error.message);
      setPasswordFailed(true);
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
        Sign in with your @{ALLOWED_EMAIL_DOMAIN} email.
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
        autoComplete="current-password"
        onChangeText={setPassword}
        placeholder="Password"
        value={password}
      />
      {status ? <Text style={styles.status}>{status}</Text> : null}
      {passwordFailed ? (
        <Pressable
          disabled={busy}
          onPress={() =>
            router.push({
              pathname: '/forgot-password',
              params: { email: email.trim().toLowerCase() },
            })
          }
          style={styles.forgotButton}
        >
          <Text style={styles.forgotButtonText}>Forgot password?</Text>
        </Pressable>
      ) : null}
      <Pressable disabled={busy} onPress={handleSignIn} style={styles.button}>
        <Text style={styles.buttonText}>
          {busy ? 'Please wait…' : 'Sign in'}
        </Text>
      </Pressable>
      <Pressable
        disabled={busy}
        onPress={() => router.push('/signup')}
        style={styles.secondaryButton}
      >
        <Text style={styles.secondaryButtonText}>Create account</Text>
      </Pressable>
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
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryButtonText: {
    color: colors.purplePrimary,
    fontWeight: '500',
  },
  forgotButton: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  forgotButtonText: {
    color: colors.purplePrimary,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
});
