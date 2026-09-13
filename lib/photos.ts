import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

const AVATAR_FILES = ['avatar.jpg', 'avatar.png', 'avatar.webp'] as const;

export async function pickProfilePhoto(): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return null;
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
  const contentType = guessContentType(localUri);
  const ext = contentType === 'image/png' ? 'png' : 'jpg';
  const path = `${userId}/avatar.${ext}`;

  await supabase.storage
    .from('avatars')
    .remove(AVATAR_FILES.map((name) => `${userId}/${name}`));

  const response = await fetch(localUri);
  const body = await response.arrayBuffer();

  const { error } = await supabase.storage.from('avatars').upload(path, body, {
    contentType,
  });

  if (error) {
    return { url: null, error: error.message };
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  return { url: `${data.publicUrl}?v=${Date.now()}`, error: null };
}
