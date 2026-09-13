import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ALLOWED_EMAIL_DOMAIN, isAllowedEmail } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { colors, radii, type } from '../lib/theme';
import { ensureUserProfile } from '../lib/users';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleAuth(mode: 'signin' | 'signup') {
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

    const { data, error } =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password,
          })
        : await supabase.auth.signUp({ email: trimmedEmail, password });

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

    if (mode === 'signup' && !data.session) {
      setStatus('Account created. Confirm your email, then sign in.');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>PCT Chapter App</Text>
      <Text style={styles.subtitle}>
        Sign in with your @{ALLOWED_EMAIL_DOMAIN} email.
      </Text>
      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        onChangeText={setEmail}
        placeholder={`netid@${ALLOWED_EMAIL_DOMAIN}`}
        style={styles.input}
        value={email}
      />
      <TextInput
        autoCapitalize="none"
        onChangeText={setPassword}
        placeholder="Password"
        secureTextEntry
        style={styles.input}
        value={password}
      />
      {status ? <Text style={styles.status}>{status}</Text> : null}
      <Pressable
        disabled={busy}
        onPress={() => handleAuth('signin')}
        style={styles.button}
      >
        <Text style={styles.buttonText}>
          {busy ? 'Please wait…' : 'Sign in'}
        </Text>
      </Pressable>
      <Pressable
        disabled={busy}
        onPress={() => handleAuth('signup')}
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
  title: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '500',
  },
  subtitle: {
    color: colors.textSecondary,
    ...type.body,
    marginBottom: 8,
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
});
