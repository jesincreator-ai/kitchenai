import {fromNodeHeaders} from 'better-auth/node';
import type express from 'express';
import {auth} from './auth.ts';

export type AppRole = 'user' | 'admin';

export function parseRoles(role: unknown): string[] {
  const raw = typeof role === 'string' && role.trim() ? role : 'user';
  return raw
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

export async function getRequestSession(req: express.Request) {
  return auth.api.getSession({headers: fromNodeHeaders(req.headers)});
}

// Server-side authorization middleware. The verified session is the only
// source of identity and role; client-side checks are never trusted.
export function requireRole(role: AppRole): express.RequestHandler {
  return async (req, res, next) => {
    try {
      const session = await getRequestSession(req);
      if (!session?.user) {
        res.status(401).json({ok: false, error: 'Please sign in to continue.'});
        return;
      }
      if (!parseRoles((session.user as {role?: string | null}).role).includes(role)) {
        res.status(403).json({ok: false, error: 'You do not have permission to access this area.'});
        return;
      }
      res.locals.authSession = session;
      next();
    } catch (err) {
      console.error('[auth] Session verification failed:', err);
      res.status(401).json({ok: false, error: 'Please sign in to continue.'});
    }
  };
}
