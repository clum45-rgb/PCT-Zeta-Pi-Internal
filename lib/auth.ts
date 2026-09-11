// Domain restriction for Supabase Auth.
// Configure/enforce the allowed campus domain here and in the Supabase Auth dashboard
// (Authentication → Providers / email domain allow-list, or a sign-in hook).
export const ALLOWED_EMAIL_DOMAIN = 'uw.edu';

export function isAllowedEmail(email: string): boolean {
  return email.toLowerCase().endsWith(`@${ALLOWED_EMAIL_DOMAIN}`);
}

// TODO: call isAllowedEmail on sign-up / sign-in before creating a session.
