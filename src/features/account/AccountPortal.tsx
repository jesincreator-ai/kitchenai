import type {AuthRoute} from '../../config/authRoutes';
import {AccountPage} from './AccountPage';
import {AdminUsersPage} from './AdminUsersPage';
import {SignInPage} from './SignInPage';
import {SignUpPage} from './SignUpPage';

export function AccountPortal({route}: {route: AuthRoute}) {
  if (route === 'sign-in') return <SignInPage />;
  if (route === 'sign-up') return <SignUpPage />;
  if (route === 'admin-users') return <AdminUsersPage />;
  return <AccountPage />;
}
