export type AppRole = 'user' | 'admin';

export const ROLE_LABELS: Record<AppRole, string> = {
  user: 'Member',
  admin: 'Administrator',
};

export const ROLE_CAPABILITIES: Record<AppRole, string[]> = {
  user: [
    'Sign in to KitchenAI on any device',
    'Open your protected account area',
    'Manage your own profile details',
  ],
  admin: [
    'Everything a member can do',
    'Open the protected user management console',
    'Promote or demote members and disable accounts',
  ],
};

export function normalizeRole(role: unknown): AppRole {
  const value = typeof role === 'string' ? role.toLowerCase() : '';
  return value.split(',').some((part) => part.trim() === 'admin') ? 'admin' : 'user';
}
