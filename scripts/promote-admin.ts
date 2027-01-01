// Grants or revokes the KitchenAI administrator role for an existing account.
// Usage: pnpm auth:admin <email> [admin|user]
import '../server/env.ts';
import {pool} from '../server/auth-db.ts';

const VALID_ROLES = new Set(['user', 'admin']);

async function main(): Promise<void> {
  const email = (process.argv[2] ?? '').trim().toLowerCase();
  const role = (process.argv[3] ?? 'admin').trim().toLowerCase();

  if (!email || !email.includes('@')) {
    console.error('Usage: pnpm auth:admin <email> [admin|user]');
    process.exitCode = 1;
    return;
  }
  if (!VALID_ROLES.has(role)) {
    console.error('Role must be "admin" or "user".');
    process.exitCode = 1;
    return;
  }

  const result = await pool.query(
    'UPDATE "user" SET role = $2, "updatedAt" = now() WHERE lower(email) = $1 RETURNING id, email, role',
    [email, role],
  );

  if (result.rowCount === 0) {
    console.error(`No account found for ${email}. Sign up in the app first, then run this again.`);
    process.exitCode = 1;
    return;
  }

  const updated = result.rows[0] as {id: string; email: string; role: string};
  console.log(`${updated.email} now has role "${updated.role}".`);
}

main()
  .catch((err) => {
    console.error('Failed to update role:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
