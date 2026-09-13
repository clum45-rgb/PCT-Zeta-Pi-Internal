import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { EditAvatar } from '../../components/edit-avatar';
import { EditNavBar } from '../../components/edit-nav-bar';
import { EditableField, LockedField } from '../../components/profile-field';
import { useAuth } from '../../lib/auth-context';
import { initialsFromNames } from '../../lib/dates';
import { pickProfilePhoto, uploadProfilePhoto } from '../../lib/photos';
import { colors } from '../../lib/theme';
import { useProfile } from '../../lib/use-profile';
import { updateUserProfile } from '../../lib/users';
import type { User } from '../../types';

export default function EditProfileScreen() {
  const { session, ready } = useAuth();
  const { user, loading } = useProfile();

  if (!ready || !session) {
    return null;
  }

  if (loading && !user) {
    return (
      <View style={styles.screen}>
        <StatusBar style="dark" />
        <Text style={styles.loading}>Loading…</Text>
      </View>
    );
  }

  if (!user) {
    return null;
  }

  return <EditProfileForm user={user} userId={session.user.id} />;
}

function EditProfileForm({ user, userId }: { user: User; userId: string }) {
  const router = useRouter();
  const [firstName, setFirstName] = useState(user.first_name);
  const [lastName, setLastName] = useState(user.last_name);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [photoUri, setPhotoUri] = useState<string | null>(user.avatar_url);
  const [photoDirty, setPhotoDirty] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [statusError, setStatusError] = useState(false);
  const [saving, setSaving] = useState(false);

  const firstNameTrimmed = firstName.trim();
  const lastNameTrimmed = lastName.trim();
  const hasChanges =
    firstNameTrimmed !== user.first_name.trim() ||
    lastNameTrimmed !== user.last_name.trim() ||
    phone.trim() !== (user.phone ?? '').trim() ||
    photoDirty;
  const saveDisabled =
    saving || !firstNameTrimmed || !lastNameTrimmed || !hasChanges;

  async function handleSave() {
    if (saveDisabled) {
      return;
    }

    setSaving(true);
    setStatus(null);
    setStatusError(false);

    let avatarUrl = user.avatar_url;
    if (photoDirty && photoUri) {
      const uploaded = await uploadProfilePhoto(userId, photoUri);
      if (uploaded.error || !uploaded.url) {
        setSaving(false);
        setStatusError(true);
        setStatus(uploaded.error ?? 'Could not upload photo.');
        return;
      }
      avatarUrl = uploaded.url;
    }

    const error = await updateUserProfile(userId, {
      first_name: firstNameTrimmed,
      last_name: lastNameTrimmed,
      phone: phone.trim() || null,
      avatar_url: avatarUrl,
    });
    setSaving(false);

    if (error) {
      setStatusError(true);
      setStatus(error);
      return;
    }

    setStatus('Saved.');
    setTimeout(() => {
      router.back();
    }, 600);
  }

  async function handleChangePhoto() {
    const uri = await pickProfilePhoto();
    if (uri) {
      setPhotoUri(uri);
      setPhotoDirty(true);
    }
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <EditNavBar
        onBack={() => router.back()}
        onSave={handleSave}
        saveDisabled={saveDisabled}
        title="Edit profile"
      />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <EditAvatar
          initials={initialsFromNames(firstNameTrimmed, lastNameTrimmed)}
          onChangePhoto={handleChangePhoto}
          photoUri={photoUri}
        />
        <EditableField
          autoCapitalize="words"
          label="First name"
          onChangeText={setFirstName}
          textContentType="givenName"
          value={firstName}
        />
        <EditableField
          autoCapitalize="words"
          label="Last name"
          onChangeText={setLastName}
          textContentType="familyName"
          value={lastName}
        />
        <EditableField
          keyboardType="phone-pad"
          label="Phone number"
          onChangeText={setPhone}
          placeholder="Optional"
          textContentType="telephoneNumber"
          value={phone}
        />
        <LockedField
          helper="Tied to your UW account, can't be changed here."
          label="Email"
          value={user.email}
        />
        <LockedField
          helper="Set by your VP or Exec — reach out to change committees."
          label="Committee"
          value={user.committee?.trim() || '—'}
        />
        {status ? (
          <Text style={statusError ? styles.statusError : styles.status}>
            {status}
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfaceCard,
    flex: 1,
  },
  content: {
    paddingBottom: 40,
    paddingHorizontal: 16,
  },
  loading: {
    color: colors.textMuted,
    padding: 24,
  },
  status: {
    color: colors.successText,
    fontSize: 14,
    marginTop: 8,
  },
  statusError: {
    color: colors.destructiveText,
    fontSize: 14,
    marginTop: 8,
  },
});
