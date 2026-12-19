import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { supabase } from './supabase';

export async function pickProfilePhoto(): Promise<string | null> {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return null;
    }
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || !result.assets[0]?.uri) {
    return null;
  }

  return result.assets[0].uri;
}

function guessContentType(uri: string): string {
  const lower = uri.toLowerCase();
  if (lower.includes('.png')) {
    return 'image/png';
  }
  if (lower.includes('.webp')) {
    return 'image/webp';
  }
  return 'image/jpeg';
}

export async function uploadProfilePhoto(
  userId: string,
  localUri: string
): Promise<{ url: string | null; error: string | null }> {
  let contentType: string;
  let body: ArrayBuffer;
  try {
    const response = await fetch(localUri);
    if (!response.ok) {
      return { url: null, error: 'Could not read the selected photo.' };
    }
    const mimeType = response.headers.get('content-type')?.split(';')[0];
    contentType =
      mimeType && /^image\/(png|webp|jpeg)$/.test(mimeType)
        ? mimeType
        : guessContentType(localUri);
    body = await response.arrayBuffer();
  } catch {
    return { url: null, error: 'Could not read the selected photo.' };
  }
  const ext = contentType === 'image/jpeg' ? 'jpg' : contentType.split('/')[1];
  // Keep the existing avatar available until the new URL has been saved.
  const version = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const path = `${userId}/avatar-${version}.${ext}`;

  const { error } = await supabase.storage.from('avatars').upload(path, body, {
    contentType,
  });

  if (error) {
    return { url: null, error: error.message };
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

export async function removeProfilePhoto(userId: string, url: string | null) {
  if (!url) {
    return;
  }
  const prefix = `/storage/v1/object/public/avatars/${userId}/`;
  try {
    const pathname = new URL(url).pathname;
    const file = pathname.startsWith(prefix)
      ? pathname.slice(prefix.length)
      : '';
    if (/^avatar(?:-[a-z0-9-]+)?\.(?:jpg|png|webp)$/.test(file)) {
      await supabase.storage.from('avatars').remove([`${userId}/${file}`]);
    }
  } catch {
    // The replacement is already saved; unsupported legacy URLs need no cleanup.
  }
}
