import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './GuestHomePage.css';
import './AuthPage.css';

const CHECK_STATUS_DELAY_MS = 2000;

function AccountCheckStatus() {
  const [showStatus, setShowStatus] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowStatus(true), CHECK_STATUS_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <p role="status">
      {showStatus && <span className="auth-page-check-status">Checking your account…</span>}
    </p>
  );
}

export default function AccountCheckPage({ failed }) {
  const { retryAccountCheck, signOut } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);

  async function leaveAccount() {
    setSigningOut(true);
    setSignOutError(false);
    try {
      const { error } = await signOut();
      if (error) setSignOutError(true);
      else navigate('/', { replace: true });
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="guest-home auth-page">
      <header className="guest-home-wrap guest-home-header">
        <span className="guest-home-wordmark">wagerly<span>.gg</span></span>
      </header>
      <main className="auth-page-content">
        {failed ? (
          <>
            <div role="alert"><h1>We couldn’t load your account</h1></div>
            <button type="button" className="auth-page-button auth-page-submit" onClick={retryAccountCheck}>
              Try again
            </button>
            {signOutError && <p className="auth-page-error auth-page-message" role="alert">We couldn’t sign you out. Try again.</p>}
            <p className="auth-page-switch">
              <button type="button" className="auth-page-signout" onClick={leaveAccount} disabled={signingOut}>
                {signingOut ? 'Signing out…' : 'Sign out'}
              </button>
            </p>
          </>
        ) : <AccountCheckStatus />}
      </main>
    </div>
  );
}
