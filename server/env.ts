import dotenv from 'dotenv';
import path from 'node:path';

let loaded = false;

// Loads project env files for the Node server the same way Vite loads them for
// the browser. Existing process environment variables always win.
export function loadServerEnv(): void {
  if (loaded) return;
  loaded = true;

  const dir = process.cwd();
  const files = process.env.NODE_ENV === 'production'
    ? ['.env.production.local', '.env.local', '.env']
    : ['.env.development.local', '.env.local', '.env'];

  for (const file of files) {
    dotenv.config({path: path.join(dir, file), quiet: true});
  }
}

loadServerEnv();
