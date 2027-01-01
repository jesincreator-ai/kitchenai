import {adminClient} from 'better-auth/client/plugins';
import {createAuthClient} from 'better-auth/react';

// Same-origin client: it uses the current host, so the session cookie works in
// local development, the v0 preview iframe, and production deployments.
export const authClient = createAuthClient({
  plugins: [adminClient()],
});

export const {signIn, signUp, signOut, useSession} = authClient;
