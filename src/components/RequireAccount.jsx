import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authLink, SIGN_IN_PATH } from '../lib/authRoutes';

export default function RequireAccount() {
  const { isAuthenticated, loading } = useAuth();
  const { pathname, search, hash } = useLocation();

  if (loading) {
    return <main className="game-access-status" role="status">Checking your session…</main>;
  }

  if (isAuthenticated) {
    return <Outlet />;
  }

  return <Navigate to={authLink(SIGN_IN_PATH, pathname + search + hash)} replace />;
}
