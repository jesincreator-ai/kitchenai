import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCog,
  UsersRound,
} from 'lucide-react';
import {ROLE_LABELS, normalizeRole} from '../../config/roles';
import {useAuth} from '../../context/AuthContext';
import {authClient} from '../../lib/auth-client';
import {navigateToPath} from '../../utils/authNavigation';
import {
  AccountShell,
  FormAlert,
  LoadingCard,
  inputClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
} from './AccountShell';

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: string | null;
  banned: boolean | null;
  createdAt: string | Date | null;
}

interface OverviewStats {
  totalUsers: number;
  adminUsers: number;
  bannedUsers: number;
  newThisWeek: number;
}

function formatJoined(value: string | Date | null): string {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {year: 'numeric', month: 'short', day: 'numeric'});
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.trim();
  const parts = source.split(/[\s@.]+/).filter(Boolean);
  return `${parts[0]?.[0] ?? 'K'}${parts[1]?.[0] ?? ''}`.toUpperCase();
}

export function AdminUsersPage() {
  const {user, isPending, isAdmin} = useAuth();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const loadData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [listResult, overviewResponse] = await Promise.all([
        authClient.admin.listUsers({
          query: {limit: 100, sortBy: 'createdAt', sortDirection: 'desc'},
        }),
        fetch('/api/admin/overview', {credentials: 'same-origin'}),
      ]);

      if (listResult.error) {
        setError('Unable to load accounts. Please retry or sign in again.');
        return;
      }

      const nextUsers = ((listResult.data?.users ?? []) as unknown as ManagedUser[]).map((entry) => ({
        id: String(entry.id),
        name: String(entry.name ?? ''),
        email: String(entry.email ?? ''),
        role: entry.role ?? 'user',
        banned: Boolean(entry.banned),
        createdAt: entry.createdAt ?? null,
      }));
      setUsers(nextUsers);

      if (overviewResponse.ok) {
        const payload = (await overviewResponse.json()) as {stats?: OverviewStats};
        if (payload?.stats) setStats(payload.stats);
      } else {
        setStats(null);
      }
    } catch {
      setError('Unable to load accounts right now. Please retry.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isPending && isAdmin) {
      void loadData();
    } else if (!isPending) {
      setLoading(false);
    }
  }, [isPending, isAdmin, loadData]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter(
      (entry) =>
        entry.email.toLowerCase().includes(query) || entry.name.toLowerCase().includes(query),
    );
  }, [users, search]);

  const runAdminAction = async (
    target: ManagedUser,
    action: () => Promise<{error?: unknown}>,
    successMessage: string,
  ) => {
    if (busyUserId) return;
    setBusyUserId(target.id);
    setError(null);
    setNotice(null);
    try {
      const result = await action();
      if (result?.error) {
        setError('That change could not be applied. Please retry.');
        return;
      }
      setNotice(successMessage);
      await loadData();
    } catch {
      setError('That change could not be applied. Please retry.');
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleRole = (target: ManagedUser) => {
    const currentRole = normalizeRole(target.role);
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    void runAdminAction(
      target,
      () => authClient.admin.setRole({userId: target.id, role: nextRole}),
      `${target.email} is now ${nextRole === 'admin' ? 'an administrator' : 'a member'}.`,
    );
  };

  const handleToggleBan = (target: ManagedUser) => {
    const shouldUnban = Boolean(target.banned);
    void runAdminAction(
      target,
      () =>
        shouldUnban
          ? authClient.admin.unbanUser({userId: target.id})
          : authClient.admin.banUser({
              userId: target.id,
              banReason: 'Disabled by a KitchenAI administrator',
            }),
      shouldUnban ? `${target.email} can sign in again.` : `${target.email} has been disabled.`,
    );
  };

  if (isPending) {
    return <LoadingCard label="Checking your administrator access..." />;
  }

  if (!user) {
    return (
      <AccountShell
        icon={<Lock className="h-6 w-6" aria-hidden="true" />}
        title="Sign in required"
        subtitle="This area is protected."
      >
        <p className="text-sm leading-relaxed text-[#4B5563]">
          Sign in with an administrator account to manage KitchenAI users and roles.
        </p>
        <button type="button" onClick={() => navigateToPath('/sign-in')} className={primaryButtonClassName}>
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span>Sign In</span>
        </button>
      </AccountShell>
    );
  }

  if (!isAdmin) {
    return (
      <AccountShell
        icon={<ShieldAlert className="h-6 w-6" aria-hidden="true" />}
        title="Access denied"
        subtitle="Administrator role required."
      >
        <p className="text-sm leading-relaxed text-[#4B5563]">
          You are signed in as <span className="font-semibold text-[#1F2937]">{user.email}</span>{' '}
          with the <span className="font-semibold text-[#1F2937]">{ROLE_LABELS[user.role]}</span>{' '}
          role. Only accounts with the Administrator role can manage users.
        </p>
        <button
          type="button"
          onClick={() => navigateToPath('/account')}
          className={`${secondaryButtonClassName} w-full`}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to my account</span>
        </button>
      </AccountShell>
    );
  }

  const statTiles: Array<{label: string; value: number | null}> = [
    {label: 'Total accounts', value: stats?.totalUsers ?? null},
    {label: 'Administrators', value: stats?.adminUsers ?? null},
    {label: 'New this week', value: stats?.newThisWeek ?? null},
    {label: 'Disabled', value: stats?.bannedUsers ?? null},
  ];

  return (
    <AccountShell
      icon={<UsersRound className="h-6 w-6" aria-hidden="true" />}
      title="User management"
      subtitle="Administrator area — manage roles and account access."
      maxWidthClass="max-w-3xl"
    >
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {statTiles.map((tile) => (
          <div key={tile.label} className="rounded-2xl border border-[#EFE6D5] bg-[#FFF8EE]/70 p-3">
            <p className="text-[11px] font-semibold text-[#5C6573]">{tile.label}</p>
            <p className="mt-1 font-display text-xl font-bold text-[#1F2937]">
              {tile.value === null ? '—' : tile.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
            aria-hidden="true"
          />
          <label htmlFor="admin-user-search" className="sr-only">
            Search users by name or email
          </label>
          <input
            id="admin-user-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className={`${inputClassName} ps-9`}
          />
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className={secondaryButtonClassName}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      <FormAlert message={error} />

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-semibold text-[#065F46]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {loading && users.length === 0 ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#EFE6D5] p-8 text-sm font-semibold text-[#5C6573]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Loading accounts...</span>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-[#EFE6D5] p-8 text-center text-sm text-[#5C6573]">
          No accounts match your search.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {filteredUsers.map((entry) => {
            const entryIsAdmin = normalizeRole(entry.role) === 'admin';
            const isSelf = entry.id === user.id;
            const isBusy = busyUserId === entry.id;
            const isBanned = Boolean(entry.banned);
            return (
              <li
                key={entry.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#EFE6D5] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B7A43]/10 text-xs font-bold text-[#1B7A43]"
                    aria-hidden="true"
                  >
                    {getInitials(entry.name, entry.email)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-sm font-bold text-[#1F2937]">
                        {entry.name || 'KitchenAI member'}
                      </p>
                      {isSelf && (
                        <span className="rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-bold text-[#4B5563]">
                          You
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[#5C6573]">{entry.email}</p>
                    <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                      Joined {formatJoined(entry.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      entryIsAdmin
                        ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#1B7A43]'
                        : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#4B5563]'
                    }`}
                  >
                    {ROLE_LABELS[normalizeRole(entry.role)]}
                  </span>
                  {isBanned && (
                    <span className="rounded-full border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-bold text-[#B91C1C]">
                      Disabled
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleToggleRole(entry)}
                    disabled={isSelf || isBusy}
                    title={isSelf ? 'You cannot change your own role' : undefined}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#EFE6D5] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#1F2937] transition hover:border-[#1B7A43] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : entryIsAdmin ? (
                      <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{entryIsAdmin ? 'Make member' : 'Make admin'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleBan(entry)}
                    disabled={isSelf || isBusy}
                    title={isSelf ? 'You cannot disable your own account' : undefined}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      isBanned
                        ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] hover:border-[#1B7A43]'
                        : 'border-[#FEE2E2] bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2]/60'
                    }`}
                  >
                    {isBanned ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isBanned ? 'Enable account' : 'Disable account'}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="border-t border-[#EFE6D5] pt-4">
        <button
          type="button"
          onClick={() => navigateToPath('/account')}
          className={`${secondaryButtonClassName} w-full sm:w-auto`}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to my account</span>
        </button>
      </div>
    </AccountShell>
  );
}
