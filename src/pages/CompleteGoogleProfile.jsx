import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './GuestHomePage.css';
import './AuthPage.css';

export default function CompleteGoogleProfile() {
  const { finishGoogleProfile, profile, signOut } = useAuth();
  const existingName = profile?.username ?? '';
  const [username, setUsername] = useState(
    /^[A-Za-z0-9_]{3,15}$/.test(existingName) && !/^g_[0-9a-f]{13}$/.test(existingName) ? existingName : '',
  );
  const [birthDate, setBirthDate] = useState(profile?.date_of_birth ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { error: failure } = await finishGoogleProfile(username, birthDate);
      if (failure) {
        setError(failure.code === '23505' ? 'Username already taken.' : failure.message);
      }
    } catch {
      setError('Could not finish setting up your account. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="guest-home auth-page">
      <header className="guest-home-wrap guest-home-header">
        <span className="guest-home-wordmark">wagerly<span>.gg</span></span>
      </header>
      <main className="auth-page-content">
        <h1>Complete your account</h1>
        <form className="auth-page-form" onSubmit={handleSubmit}>
          <div className="auth-page-field">
            <label htmlFor="google-username">Username</label>
            <input id="google-username" value={username} onChange={(event) => setUsername(event.target.value)}
              autoComplete="username" autoCapitalize="none" pattern="[A-Za-z0-9_]{3,15}" maxLength={15}
              aria-describedby="google-username-hint" required />
            <p id="google-username-hint" className="auth-page-hint">3–15 letters, numbers or underscores.</p>
          </div>
          <div className="auth-page-field">
            <label htmlFor="google-birth-date">Date of birth</label>
            <input id="google-birth-date" type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)}
              autoComplete="bday" aria-describedby="google-birth-date-hint" required />
            <p id="google-birth-date-hint" className="auth-page-hint">You must be 18 or older.</p>
          </div>
          {error && <p className="auth-page-error" role="alert">{error}</p>}
          <button className="auth-page-button auth-page-submit" disabled={busy}>
            {busy ? 'Please wait…' : 'Continue'}
          </button>
        </form>
        <p className="auth-page-switch">
          <button type="button" className="auth-page-signout" onClick={signOut} disabled={busy}>Sign out</button>
        </p>
      </main>
    </div>
  );
}
