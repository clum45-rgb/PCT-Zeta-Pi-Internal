import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ALLOWED_EMAIL_DOMAIN, isAllowedEmail } from '../lib/auth';
import { supabase } from '../lib/supabase';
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
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
  },
  subtitle: {
    marginBottom: 8,
  },
  input: {
    borderColor: '#ccc',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  status: {
    color: '#9b1c1c',
  },
  button: {
    alignItems: 'center',
    backgroundColor: '#1d4ed8',
    borderRadius: 8,
    paddingVertical: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryButtonText: {
    color: '#1d4ed8',
  },
});
