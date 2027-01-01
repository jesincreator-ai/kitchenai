import {useEffect, useState, type FormEvent} from 'react';
import {Eye, EyeOff, Loader2, LogIn, UserPlus} from 'lucide-react';
import {TurnstileWidget, isTurnstileConfigured} from '../../components/TurnstileWidget';
import {useAuth} from '../../context/AuthContext';
import {signUp} from '../../lib/auth-client';
import {navigateToPath} from '../../utils/authNavigation';
import {isValidEmail} from '../../utils/formSecurity';
import {
  AccountShell,
  FormAlert,
  inputClassName,
  labelClassName,
  primaryButtonClassName,
} from './AccountShell';
import {describeAuthError} from './authErrors';

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;

export function SignUpPage() {
  const {isPending, isSignedIn} = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isPending && isSignedIn) {
      navigateToPath('/account');
    }
  }, [isPending, isSignedIn]);

  const resetTurnstile = () => {
    setTurnstileToken('');
    setTurnstileResetKey((key) => key + 1);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 2 || cleanName.length > 80) {
      setFormError('Please enter your name (2 to 80 characters).');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
      setFormError(`Password must be between ${PASSWORD_MIN} and ${PASSWORD_MAX} characters.`);
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }
    if (isTurnstileConfigured() && !turnstileToken) {
      setFormError('Please complete the security check before creating your account.');
      return;
    }

    setSubmitting(true);
    try {
      const {error} = await signUp.email({
        name: cleanName,
        email: cleanEmail,
        password,
        fetchOptions: {
          headers: turnstileToken ? {'x-captcha-response': turnstileToken} : {},
        },
      });
      if (error) {
        setFormError(describeAuthError(error, 'sign-up'));
        resetTurnstile();
        return;
      }
      navigateToPath('/account');
    } catch {
      setFormError('We could not create your account right now. Please try again.');
      resetTurnstile();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AccountShell
      icon={<UserPlus className="h-6 w-6" aria-hidden="true" />}
      title="Create your KitchenAI account"
      subtitle="One account for your profile and personalized kitchen."
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="sign-up-name" className={labelClassName}>
            Name
          </label>
          <input
            id="sign-up-name"
            type="text"
            autoComplete="name"
            maxLength={80}
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="Your name"
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="sign-up-email" className={labelClassName}>
            Email
          </label>
          <input
            id="sign-up-email"
            type="email"
            autoComplete="email"
            maxLength={120}
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="you@example.com"
            className={inputClassName}
          />
        </div>

        <div>
          <label htmlFor="sign-up-password" className={labelClassName}>
            Password
          </label>
          <div className="relative">
            <input
              id="sign-up-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={PASSWORD_MIN}
              maxLength={PASSWORD_MAX}
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder={`At least ${PASSWORD_MIN} characters`}
              aria-describedby="sign-up-password-hint"
              className={`${inputClassName} pe-10`}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5C6573] hover:text-[#1F2937]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <p id="sign-up-password-hint" className="mt-1.5 text-[11px] text-[#5C6573]">
            Use at least {PASSWORD_MIN} characters.
          </p>
        </div>

        <div>
          <label htmlFor="sign-up-confirm" className={labelClassName}>
            Confirm password
          </label>
          <input
            id="sign-up-confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            maxLength={PASSWORD_MAX}
            required
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="Re-enter your password"
            className={inputClassName}
          />
        </div>

        <FormAlert message={formError} />

        <TurnstileWidget
          resetKey={turnstileResetKey}
          onVerify={(token) => setTurnstileToken(token)}
          onExpire={() => setTurnstileToken('')}
          onError={() => setTurnstileToken('')}
          className="pt-1"
        />

        <button type="submit" disabled={submitting} className={primaryButtonClassName}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Create Account</span>
            </>
          )}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE6D5] pt-4 text-xs">
        <span className="text-[#5C6573]">Already have an account?</span>
        <button
          type="button"
          onClick={() => navigateToPath('/sign-in')}
          className="inline-flex items-center gap-1.5 font-bold text-[#1B7A43] hover:underline min-h-[32px]"
        >
          <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign in</span>
        </button>
      </div>
    </AccountShell>
  );
}
