import './env.ts';
import {betterAuth} from 'better-auth';
import {admin, captcha} from 'better-auth/plugins';
import {pool} from './auth-db.ts';

const isProduction = process.env.NODE_ENV === 'production';

function resolveBaseUrl(): string | undefined {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  if (process.env.V0_RUNTIME_URL) return process.env.V0_RUNTIME_URL;
  return isProduction ? undefined : `http://localhost:${process.env.PORT || 3000}`;
}

const turnstileSecretKey = (process.env.TURNSTILE_SECRET_KEY ?? '').trim();

// v0 previews are served from a per-session *.v0.build host that is not exposed
// as a server env var. In development only, trust the exact host the request was
// addressed to (never the Origin header) when it is a v0-managed preview host,
// so same-origin fetch requests from the preview iframe pass the origin check.
const V0_PREVIEW_HOST_SUFFIXES = ['.v0.build', '.v0.app', '.v0.dev', '.vercel.run'];

function getDevPreviewOrigins(request?: Request): string[] {
  if (isProduction || !request) return [];
  const origins = new Set<string>();
  const candidates = [request.headers.get('host'), request.headers.get('x-forwarded-host')?.split(',')[0]];
  for (const raw of candidates) {
    const host = (raw ?? '').trim().toLowerCase();
    if (!host) continue;
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*(\.[a-z]{2,})?(:\d+)?$/.test(host)) continue;
    if (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) {
      origins.add(`http://${host}`);
      continue;
    }
    if (V0_PREVIEW_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))) {
      origins.add(`https://${host}`);
    }
  }
  return [...origins];
}

export const auth = betterAuth({
  database: pool,
  baseURL: resolveBaseUrl(),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
  },
  trustedOrigins: (request) => [
    ...(isProduction
      ? []
      : [
          'http://localhost:3000',
          'http://127.0.0.1:3000',
          'http://localhost:5173',
          ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
          ...(process.env.V0_DEV_APP_URL ? [process.env.V0_DEV_APP_URL] : []),
          ...(process.env.V0_BUILD_URL ? [process.env.V0_BUILD_URL] : []),
          ...(process.env.V0_SANDBOX_URL ? [process.env.V0_SANDBOX_URL] : []),
          ...getDevPreviewOrigins(request),
        ]),
    ...(isProduction
      ? [
          ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
          ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
            : []),
        ]
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  plugins: [
    admin({
      defaultRole: 'user',
      adminRoles: ['admin'],
      bannedUserMessage: 'This account has been disabled. Contact a KitchenAI administrator.',
    }),
    ...(turnstileSecretKey
      ? [
          captcha({
            provider: 'cloudflare-turnstile',
            secretKey: turnstileSecretKey,
            endpoints: ['/sign-up/email', '/sign-in/email'],
          }),
        ]
      : []),
  ],
  ...(isProduction
    ? {}
    : {
        advanced: {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, sign-in succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }),
});

export type AuthSession = typeof auth.$Infer.Session;
