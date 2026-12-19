import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import { supabase } from './supabase';

const PAGES_BASE_PATH = '/PCT-Zeta-Pi-Internal';

function paramsFromUrl(url: string): URLSearchParams {
  const hashIndex = url.indexOf('#');
  const queryIndex = url.indexOf('?');
  const hash = hashIndex >= 0 ? url.slice(hashIndex + 1) : '';
  const queryEnd = hashIndex >= 0 ? hashIndex : url.length;
  const query =
    queryIndex >= 0 && queryIndex < queryEnd
      ? url.slice(queryIndex + 1, queryEnd)
      : '';
  const params = new URLSearchParams(query);
  new URLSearchParams(hash).forEach((value, key) => {
    params.set(key, value);
  });
  return params;
}

function clearRecoveryParamsFromUrl() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  [
    'access_token',
    'refresh_token',
    'expires_in',
    'expires_at',
    'token_type',
    'type',
  ].forEach((key) => {
    params.delete(key);
  });
  const search = params.toString();
  const cleanUrl = `${window.location.pathname}${search ? `?${search}` : ''}`;
  window.history.replaceState(window.history.state, '', cleanUrl);
}

export function passwordResetRedirectUrl(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const { origin, pathname } = window.location;
    if (pathname.startsWith(PAGES_BASE_PATH)) {
      return `${origin}${PAGES_BASE_PATH}/`;
    }
    return `${origin}/`;
  }

  return Linking.createURL('/');
}

export async function consumePasswordRecoveryUrl(
  url: string | null
): Promise<boolean> {
  if (!url) {
    return false;
  }

  const params = paramsFromUrl(url);
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  const type = params.get('type');

  if (type !== 'recovery' || !accessToken || !refreshToken) {
    return false;
  }

  const { error } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  if (error) {
    return false;
  }

  clearRecoveryParamsFromUrl();
  return true;
}

export async function consumeIncomingPasswordRecovery(): Promise<boolean> {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return consumePasswordRecoveryUrl(window.location.href);
  }

  return consumePasswordRecoveryUrl(await Linking.getInitialURL());
}
