export type AuthRoute = 'sign-in' | 'sign-up' | 'account' | 'admin-users';

const AUTH_ROUTE_PATHS: Record<AuthRoute, string> = {
  'sign-in': '/sign-in',
  'sign-up': '/sign-up',
  account: '/account',
  'admin-users': '/account/admin',
};

function normalize(value: string): string {
  return String(value || '')
    .trim()
    .replace(/\/+$/, '')
    .toLowerCase();
}

function toPathname(pathname: string, hash: string): string[] {
  const path = normalize(pathname);
  const hashPath = normalize(hash).replace(/^#\/?/, '/');
  return [path, hashPath];
}

export function getAuthRoute(pathname: string, hash: string): AuthRoute | null {
  const candidates = toPathname(pathname, hash);
  for (const [route, routePath] of Object.entries(AUTH_ROUTE_PATHS) as Array<[AuthRoute, string]>) {
    if (candidates.includes(routePath)) return route;
  }
  return null;
}

export function isAuthRoutePath(pathname: string, hash: string): boolean {
  return getAuthRoute(pathname, hash) !== null;
}

export function getAuthRoutePath(route: AuthRoute): string {
  return AUTH_ROUTE_PATHS[route];
}
