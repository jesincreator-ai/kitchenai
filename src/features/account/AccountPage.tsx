import {useState} from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
  Store,
  UsersRound,
} from 'lucide-react';
import {ROLE_CAPABILITIES, ROLE_LABELS} from '../../config/roles';
import {useAuth} from '../../context/AuthContext';
import {navigateToPath} from '../../utils/authNavigation';
import {
  AccountShell,
  LoadingCard,
  primaryButtonClassName,
  secondaryButtonClassName,
} from './AccountShell';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'K';
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase() || 'K';
}

function formatJoined(value: string | Date | null): string {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {year: 'numeric', month: 'short', day: 'numeric'});
}

export function AccountPage() {
  const {user, isPending, isAdmin, role, signOut} = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  if (isPending) {
    return <LoadingCard label="Checking your session..." />;
  }

  if (!user || !role) {
    return (
      <AccountShell
        icon={<Lock className="h-6 w-6" aria-hidden="true" />}
        title="Sign in required"
        subtitle="This is a protected account area."
      >
        <p className="text-sm leading-relaxed text-[#4B5563]">
          Sign in or create a KitchenAI account to open your profile, see your role, and manage
          your access.
        </p>
        <div className="flex flex-col gap-2.5">
          <button type="button" onClick={() => navigateToPath('/sign-in')} className={primaryButtonClassName}>
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => navigateToPath('/sign-up')}
            className={`${secondaryButtonClassName} w-full`}
          >
            <span>Create an account</span>
          </button>
        </div>
      </AccountShell>
    );
  }

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
      navigateToPath('/');
    }
  };

  return (
    <AccountShell
      icon={<ShieldCheck className="h-6 w-6" aria-hidden="true" />}
      title="My account"
      subtitle="Your profile and access level on KitchenAI."
      maxWidthClass="max-w-xl"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-[#EFE6D5] bg-[#FFF8EE]/70 p-4">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1B7A43] text-sm font-bold text-white"
          aria-hidden="true"
        >
          {getInitials(user.name)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#1F2937]">{user.name || 'KitchenAI member'}</p>
          <p className="truncate text-xs text-[#5C6573]">{user.email}</p>
        </div>
        <span
          className={`ms-auto shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
            isAdmin
              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#1B7A43]'
              : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#4B5563]'
          }`}
        >
          {ROLE_LABELS[role]}
        </span>
      </div>

      <dl className="space-y-2.5 rounded-2xl border border-[#EFE6D5] p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <dt className="font-semibold text-[#5C6573]">Role</dt>
          <dd className="font-bold text-[#1F2937]">{ROLE_LABELS[role]}</dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <dt className="font-semibold text-[#5C6573]">Member since</dt>
          <dd className="font-bold text-[#1F2937]">{formatJoined(user.createdAt)}</dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <dt className="font-semibold text-[#5C6573]">Account ID</dt>
          <dd className="max-w-[220px] truncate font-mono text-[11px] font-semibold text-[#1F2937]">
            {user.id}
          </dd>
        </div>
      </dl>

      <div className="rounded-2xl border border-[#EFE6D5] p-4">
        <h2 className="text-xs font-bold uppercase tracking-wide text-[#5C6573]">
          What this role can do
        </h2>
        <ul className="mt-3 space-y-2">
          {ROLE_CAPABILITIES[role].map((capability) => (
            <li key={capability} className="flex items-start gap-2 text-sm text-[#1F2937]">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1B7A43]" aria-hidden="true" />
              <span>{capability}</span>
            </li>
          ))}
        </ul>
      </div>

      {isAdmin && (
        <div className="space-y-3 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5]/60 p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#1B7A43]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#1F2937]">Administrator tools</h2>
          </div>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigateToPath('/account/admin')}
              className={`${primaryButtonClassName} justify-between`}
            >
              <span className="inline-flex items-center gap-2">
                <UsersRound className="h-4 w-4" aria-hidden="true" />
                <span>User management</span>
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigateToPath('/admin')}
              className={`${secondaryButtonClassName} w-full justify-between`}
            >
              <span className="inline-flex items-center gap-2">
                <Store className="h-4 w-4" aria-hidden="true" />
                <span>Store admin console</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="border-t border-[#EFE6D5] pt-4">
        <button
          type="button"
          onClick={() => void handleSignOut()}
          disabled={signingOut}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-2.5 text-xs font-bold text-[#DC2626] transition hover:bg-[#FEE2E2]/60 disabled:opacity-60"
        >
          {signingOut ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{signingOut ? 'Signing out...' : 'Sign Out'}</span>
        </button>
      </div>
    </AccountShell>
  );
}
