export interface AuthClientError {
  code?: string | null;
  message?: string | null;
  status?: number | null;
}

// Generic, user-safe messages. Raw provider detail stays out of the UI so we
// never reveal whether an email address is registered.
export function describeAuthError(
  error: AuthClientError | null | undefined,
  context: 'sign-in' | 'sign-up',
): string {
  const code = String(error?.code ?? '').toUpperCase();

  if (code === 'MISSING_RESPONSE' || code === 'VERIFICATION_FAILED') {
    return 'Security check failed. Please try again.';
  }
  if (code === 'BANNED_USER') {
    return 'This account has been disabled. Contact a KitchenAI administrator.';
  }
  if (code === 'TOO_MANY_REQUESTS' || error?.status === 429) {
    return 'Too many attempts. Please wait a moment and try again.';
  }

  if (context === 'sign-in') {
    if (
      code === 'INVALID_EMAIL_OR_PASSWORD' ||
      code === 'INVALID_CREDENTIALS' ||
      code === 'USER_NOT_FOUND'
    ) {
      return 'Incorrect email or password. Please try again.';
    }
    return 'We could not sign you in right now. Please try again.';
  }

  if (code === 'PASSWORD_TOO_SHORT' || code === 'PASSWORD_TOO_LONG') {
    return 'Password must be between 8 and 128 characters.';
  }
  if (code === 'USER_ALREADY_EXISTS' || code === 'EMAIL_ALREADY_TAKEN') {
    return 'We could not create that account. If you already have one, sign in instead.';
  }
  return 'We could not create your account right now. Please try again.';
}
