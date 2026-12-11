import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';

export default function RequireGameAccount() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return <main className="game-access-status" role="status">Checking your session…</main>;
  }

  if (user && !user.is_anonymous) {
    return <Outlet />;
  }

  return (
    <AuthModal
      title="Sign in to play"
      closeOnSignIn={false}
      onClose={() => navigate('/', { replace: true })}
    />
  );
}
