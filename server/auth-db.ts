import './env.ts';
import {drizzle} from 'drizzle-orm/node-postgres';
import {Pool} from 'pg';
import * as schema from './auth-schema.ts';

// Single shared pool for Better Auth and app queries (Neon Postgres).
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});

export const db = drizzle(pool, {schema});
