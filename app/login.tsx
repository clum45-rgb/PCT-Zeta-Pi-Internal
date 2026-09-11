import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ALLOWED_EMAIL_DOMAIN, isAllowedEmail } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { colors } from '../lib/theme';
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
      <Image
        source={require('../assets/images/pct-logo.png')}
        style={styles.logo}
      />
      <Text style={styles.title}>PCT Zeta Pi Chapter</Text>
      <Text style={styles.subtitle}>
        Sign in with your @{ALLOWED_EMAIL_DOMAIN} email.
      </Text>
      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        onChangeText={setEmail}
        placeholder={`netid@${ALLOWED_EMAIL_DOMAIN}`}
        placeholderTextColor={colors.secondary}
        style={styles.input}
        value={email}
      />
      <TextInput
        autoCapitalize="none"
        onChangeText={setPassword}
        placeholder="Password"
        placeholderTextColor={colors.secondary}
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
    backgroundColor: colors.primary,
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: 24,
  },
  logo: {
    alignSelf: 'center',
    height: 120,
    marginBottom: 8,
    width: 120,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  input: {
    borderColor: colors.secondary,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  status: {
    color: colors.secondary,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.secondary,
    borderRadius: 8,
    paddingVertical: 12,
  },
  buttonText: {
    color: colors.primary,
    fontWeight: '600',
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryButtonText: {
    color: colors.secondary,
  },
});
