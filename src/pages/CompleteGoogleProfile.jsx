import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BirthDateFields from '../components/BirthDateFields';
import SignUpUsernameInput from '../components/SignUpUsernameInput';
import { readBirthDate } from '../lib/birthDate';
import { PLAYER_HANDLE_PATTERN } from '../lib/playerHandle';
import './GuestHomePage.css';
import './AuthPage.css';

export default function CompleteGoogleProfile() {
  const { finishGoogleProfile, confirmGoogleProfile, profile, profileSetup, retryAccountCheck, signOut } = useAuth();
  const navigate = useNavigate();
  const headingRef = useRef(null);
  const [username, setUsername] = useState('');
  const [birthDateIssue, setBirthDateIssue] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const checking = profileSetup === 'loading';
  const checkFailed = profileSetup === 'error';

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  async function leaveSetup() {
    setSigningOut(true);
    setError('');
    try {
      const { error } = await signOut();
      if (error) setError('We couldn’t sign you out. Try again.');
      else navigate('/', { replace: true });
    } catch {
      setError('We couldn’t sign you out. Try again.');
    } finally {
      setSigningOut(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (checking) return;
    if (checkFailed) {
      retryAccountCheck();
      return;
    }
    setError('');
    setBirthDateIssue(null);
    const form = event.currentTarget;
    if (!needsVerification && !PLAYER_HANDLE_PATTERN.test(username)) {
      setError(username ? 'Use 3–15 letters, numbers or underscores.' : 'Enter a username.');
      form.elements.playerHandle.focus();
      return;
    }
    const birthDate = needsVerification ? null : readBirthDate(new FormData(form));
    if (birthDate?.issue) {
      setBirthDateIssue(birthDate.issue);
      form.elements[birthDate.issue.field].focus();
      return;
    }
    setBusy(true);
    try {
      const { error: failure, needsVerification: checkAgain } = needsVerification
        ? await confirmGoogleProfile()
        : await finishGoogleProfile(username, birthDate.date);
      setNeedsVerification(!!checkAgain);
      if (failure) {
        if (/^You must be 18 or older\.?$/.test(failure.message)) {
          setBirthDateIssue({ field: 'birthYear', message: 'You must be 18 or older.' });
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
        <h1 ref={headingRef} tabIndex={-1}>Complete your account</h1>
        <form className="auth-page-form" autoComplete="off" onSubmit={handleSubmit}>
          <div className="auth-page-field">
            <label htmlFor="google-player-handle">Username</label>
            <SignUpUsernameInput
              id="google-player-handle"
              value={username}
              onValueChange={setUsername}
              aria-describedby="google-username-hint"
              disabled={needsVerification}
            />
            <p id="google-username-hint" className="auth-page-hint">3–15 letters, numbers or underscores.</p>
          </div>
          <BirthDateFields
            id="google-birth-date"
            initialDate={profile?.date_of_birth ?? ''}
            issue={birthDateIssue}
            onChange={birthDateIssue ? () => setBirthDateIssue(null) : undefined}
            disabled={needsVerification}
          />
          {error && <p className="auth-page-error" role="alert">{error}</p>}
          {checkFailed && <p className="auth-page-error" role="alert">We couldn’t check your account. Try again to continue.</p>}
          <button className="auth-page-button auth-page-submit" disabled={checking || busy || signingOut} formNoValidate={checkFailed}>
            {checkFailed ? 'Try again' : busy ? 'Please wait…' : needsVerification ? 'Check again' : 'Continue'}
          </button>
        </form>
        <p className="auth-page-switch">
          <button type="button" className="auth-page-signout" onClick={leaveSetup} disabled={busy || signingOut}>
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </p>
      </main>
    </div>
  );
}
