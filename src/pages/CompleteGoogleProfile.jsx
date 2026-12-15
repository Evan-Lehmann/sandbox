import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import BirthDateFields from '../components/BirthDateFields';
import { getBirthDateIssue, readBirthDate } from '../lib/birthDate';
import './GuestHomePage.css';
import './AuthPage.css';

export default function CompleteGoogleProfile() {
  const { finishGoogleProfile, profile, signOut } = useAuth();
  const [username, setUsername] = useState('');
  const [birthDateError, setBirthDateError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBirthDateError('');
    const form = event.currentTarget;
    const birthDate = readBirthDate(new FormData(form));
    const birthDateIssue = getBirthDateIssue(birthDate);
    if (birthDateIssue) {
      setBirthDateError(birthDateIssue.message);
      form.elements[birthDateIssue.field].focus();
      return;
    }
    setBusy(true);
    try {
      const { error: failure } = await finishGoogleProfile(username, birthDate);
      if (failure) {
        if (/^You must be 18 or older\.?$/.test(failure.message)) {
          setBirthDateError('You must be 18 or older.');
          form.elements.birthYear.focus();
        } else {
          setError(failure.code === '23505' ? 'Username already taken.' : failure.message);
        }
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
            <input id="google-username" name="username" value={username} onChange={(event) => setUsername(event.target.value)}
              autoComplete="off" autoCapitalize="none" pattern="[A-Za-z0-9_]{3,15}" maxLength={15}
              aria-describedby="google-username-hint" required />
            <p id="google-username-hint" className="auth-page-hint">3–15 letters, numbers or underscores.</p>
          </div>
          <BirthDateFields
            id="google-birth-date"
            initialDate={profile?.date_of_birth ?? ''}
            error={birthDateError}
            onChange={() => setBirthDateError('')}
          />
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
