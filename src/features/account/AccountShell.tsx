import type {ReactNode} from 'react';
import {ArrowLeft} from 'lucide-react';
import {navigateToPath} from '../../utils/authNavigation';

export const inputClassName =
  'w-full rounded-xl border border-[#EFE6D5] bg-[#FFF8EE]/60 px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#9CA3AF] focus:border-[#1B7A43] focus:outline-none focus:ring-2 focus:ring-[#1B7A43]/20 min-h-[44px]';

export const primaryButtonClassName =
  'w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B7A43] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#156336] disabled:opacity-60 min-h-[46px]';

export const secondaryButtonClassName =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#EFE6D5] bg-white px-4 py-2.5 text-xs font-bold text-[#1F2937] transition hover:border-[#1B7A43] disabled:opacity-60 min-h-[42px]';

export const subtleButtonClassName =
  'inline-flex items-center gap-1 rounded-xl border border-[#EFE6D5] bg-white px-3.5 py-2 text-xs font-bold text-[#1F2937] transition hover:border-[#1B7A43] min-h-[38px]';

export const labelClassName = 'mb-1.5 block text-xs font-bold text-[#1F2937]';

interface AccountShellProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function AccountShell({
  icon,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-md',
}: AccountShellProps) {
  return (
    <div className="min-h-screen bg-[#FFF8EE] px-4 py-8 text-[#1F2937] sm:py-12">
      <div className={`mx-auto flex w-full flex-col gap-4 ${maxWidthClass}`}>
        <button
          type="button"
          onClick={() => navigateToPath('/')}
          className={`${subtleButtonClassName} self-start`}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to KitchenAI</span>
        </button>

        <div className="space-y-5 rounded-3xl border border-[#EFE6D5] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1B7A43]/10 text-[#1B7A43]">
              {icon}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl font-bold text-[#1F2937]">{title}</h1>
              <p className="text-xs text-[#5C6573]">{subtitle}</p>
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export function FormAlert({message}: {message: string | null}) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
    >
      {message}
    </div>
  );
}

export function LoadingCard({label}: {label: string}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFF8EE] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#EFE6D5] bg-white p-8 text-center shadow-xs">
        <div
          className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#1B7A43]/25 border-t-[#1B7A43]"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-semibold text-[#1F2937]">{label}</p>
      </div>
    </div>
  );
}
