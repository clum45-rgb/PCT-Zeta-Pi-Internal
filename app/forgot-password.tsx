import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ALLOWED_EMAIL_DOMAIN, isAllowedEmail } from '../lib/auth';
import { passwordResetRedirectUrl } from '../lib/password-recovery';
import { supabase } from '../lib/supabase';
import { colors, radii, type } from '../lib/theme';

function initialEmail(value: string | string[] | undefined): string {
  if (typeof value === 'string') {
    return value;
  }
  return value?.[0] ?? '';
}

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string | string[] }>();
  const [email, setEmail] = useState(() => initialEmail(params.email));
  const [status, setStatus] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSend() {
    const trimmedEmail = email.trim().toLowerCase();

    if (!isAllowedEmail(trimmedEmail)) {
      setSent(false);
      setStatus(`Use a @${ALLOWED_EMAIL_DOMAIN} email.`);
      return;
    }

    setBusy(true);
    setStatus(null);
    setSent(false);

    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo: passwordResetRedirectUrl(),
    });

    setBusy(false);

    if (error) {
      setStatus(error.message);
      return;
    }

    setSent(true);
    setStatus('Check your email for a reset link.');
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
        Enter your @{ALLOWED_EMAIL_DOMAIN} email and we will send a reset link.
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
      {status ? (
        <Text style={sent ? styles.success : styles.status}>{status}</Text>
      ) : null}
      <Pressable disabled={busy} onPress={handleSend} style={styles.button}>
        <Text style={styles.buttonText}>{busy ? 'Please wait…' : 'Send'}</Text>
      </Pressable>
      <Pressable
        disabled={busy}
        onPress={() => router.replace('/login')}
        style={styles.secondaryButton}
      >
        <Text style={styles.secondaryButtonText}>Back to sign in</Text>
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
  success: {
    color: colors.successText,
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
