import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BirthDateFields from '../components/BirthDateFields';
import SignUpUsernameInput from '../components/SignUpUsernameInput';
import { readBirthDate } from '../lib/birthDate';
import { PLAYER_HANDLE_PATTERN } from '../lib/playerHandle';
import { authDestination, authLink, SIGN_IN_PATH, SIGN_UP_PATH, storeGoogleReturn } from '../lib/authRoutes';
import googleLogo from '../assets/google.svg';
import './GuestHomePage.css';
import './AuthPage.css';

const SIGNUP_UNCONFIRMED = 'We couldn’t confirm your sign-up. If you received a confirmation email, open its link. Otherwise, try again.';
const FIELD_HINTS = {
  email: 'Enter a valid email address.',
  password: 'Use at least 8 characters.',
  playerHandle: 'Use 3–15 letters, numbers or underscores.',
  birthDate: 'Enter a valid date of birth.',
};

function FieldHint({ id, hint, error }) {
  if (error) return <p id={id} className="auth-page-error" role="alert">{error}</p>;
  if (hint) return <p id={id} className="auth-page-hint">{hint}</p>;
  return null;
}

export default function AuthPage({ mode, googleCallback }) {
  const { isAuthenticated, loading, signUp, signIn, signInWithGoogle, isUsernameAvailable } = useAuth();
  const [params] = useSearchParams();
  const { state } = useLocation();
  const isSignUp = mode === 'signup';
  const title = isSignUp ? 'Create account' : 'Sign in';
  const googleErrorMessage = isSignUp
    ? 'Google sign-up couldn’t finish. Try again or create your account with email.'
    : 'Google sign-in couldn’t finish. Try again or sign in with email.';
  const headingRef = useRef(null);
  const returnTo = authDestination(params.get('returnTo') ?? googleCallback?.returnTo);
  const [username, setUsername] = useState('');
  const [usernameCheck, setUsernameCheck] = useState(null);
  const [fieldError, setFieldError] = useState(null);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState('');
  const [dismissedGoogleError, setDismissedGoogleError] = useState(false);
  const visibleError = error || (state?.googleError && !dismissedGoogleError ? googleErrorMessage : '');
  const [confirmationSent, setConfirmationSent] = useState(false);
  const usernameTaken = usernameCheck?.username === username && usernameCheck.available === false;
  const emailError = fieldError?.name === 'email' ? fieldError.message : null;
  const passwordError = fieldError?.name === 'password' ? fieldError.message : null;
  const usernameError = fieldError?.name === 'playerHandle' ? fieldError.message : null;
  const birthDateIssue = fieldError?.name === 'birthDate' ? fieldError : null;

  useEffect(() => {
    headingRef.current?.focus();
  }, [isSignUp]);

  useEffect(() => {
    if (googleCallback && !loading) storeGoogleReturn(null);
  }, [googleCallback, loading]);

  useEffect(() => {
    if (!isSignUp || !PLAYER_HANDLE_PATTERN.test(username)) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const available = await isUsernameAvailable(username);
      if (!cancelled) setUsernameCheck({ username, available });
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isSignUp, username, isUsernameAvailable]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setDismissedGoogleError(true);
    setConfirmationSent(false);
    setFieldError(null);

    const formElement = event.currentTarget;
    function showFieldError(input, message) {
      setFieldError({ name: input.dataset.field ?? input.name, field: input.name, message });
      input.focus();
    }

    const invalidInput = Array.from(formElement.elements).find((input) => input.name === 'playerHandle'
      ? !PLAYER_HANDLE_PATTERN.test(username)
      : input.willValidate && !input.validity.valid);
    if (invalidInput) {
      const field = invalidInput.dataset.field ?? invalidInput.name;
      const required = field === 'playerHandle' ? !username : invalidInput.validity.valueMissing;
      const message = required ? 'Required.' : FIELD_HINTS[field];
      showFieldError(invalidInput, message);
      return;
    }

    const form = new FormData(formElement);
    const email = form.get('email').trim();
    const password = form.get('password');

    if (isSignUp && usernameTaken) {
      showFieldError(formElement.elements.playerHandle, 'Username already taken.');
      return;
    }
    const birthDate = isSignUp ? readBirthDate(form) : null;
    if (birthDate?.issue) {
      showFieldError(formElement.elements[birthDate.issue.field], birthDate.issue.message);
      return;
    }

    setPending('email');
    try {
      const { data, error: authError } = isSignUp
        ? await signUp(email, password, username, birthDate.date)
        : await signIn(email, password);

      if (authError) {
        setError(isSignUp && authError.name === 'AuthRetryableFetchError' ? SIGNUP_UNCONFIRMED : authError.message);
      } else if (isSignUp && !data.session) {
        setConfirmationSent(true);
      }
    } catch (error) {
      setError(isSignUp && error?.name === 'TimeoutError' ? SIGNUP_UNCONFIRMED : 'We couldn’t reach Wagerly. Try again.');
    } finally {
      setPending(null);
    }
  }

  async function handleGoogle() {
    setPending('google');
    setError('');
    setDismissedGoogleError(true);

    try {
      storeGoogleReturn(isSignUp ? SIGN_UP_PATH : SIGN_IN_PATH, returnTo);
      const { error: authError } = await signInWithGoogle();
      if (!authError) return;
    } catch {
      // Fall back to email if the OAuth redirect cannot start.
    }
    storeGoogleReturn(null);
    setError(googleErrorMessage);
    setPending(null);
  }

  if (!loading && isAuthenticated) {
    return <Navigate to={returnTo} replace />;
  }

  if (googleCallback) {
    return <Navigate to={authLink(googleCallback.entryPath, returnTo)} state={{ googleError: true }} replace />;
  }

  return (
    <div className="guest-home auth-page">
      <header className="guest-home-wrap guest-home-header">
        <Link className="guest-home-wordmark" to="/" aria-label="Wagerly home">
          wagerly<span>.gg</span>
        </Link>
      </header>
      <main className="auth-page-content">
        <h1 ref={headingRef} tabIndex={-1}>{title}</h1>
        <form
          className="auth-page-form"
          autoComplete={isSignUp ? 'off' : undefined}
          onSubmit={handleSubmit}
          onChange={(event) => {
            if (event.target.name === fieldError?.name) setFieldError(null);
          }}
          noValidate
        >
          <div className="auth-page-field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              aria-describedby={emailError ? 'auth-email-hint' : undefined}
              aria-invalid={!!emailError || undefined}
              required
            />
            <FieldHint id="auth-email-hint" error={emailError} />
          </div>
          <div className="auth-page-field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              minLength={isSignUp ? 8 : undefined}
              aria-describedby={isSignUp || passwordError ? 'auth-password-hint' : undefined}
              aria-invalid={!!passwordError || undefined}
              required
            />
            <FieldHint id="auth-password-hint" hint={isSignUp && '8 characters minimum.'} error={passwordError} />
          </div>
          {isSignUp && (
            <>
              <div className="auth-page-field">
                <label htmlFor="signup-player-handle">Username</label>
                <SignUpUsernameInput
                  id="signup-player-handle"
                  aria-describedby="auth-username-hint"
                  aria-invalid={!!usernameError || usernameTaken || undefined}
                  value={username}
                  onValueChange={(value) => setUsername(value.replace(/\s/g, ''))}
                />
                <FieldHint
                  id="auth-username-hint"
                  hint="3–15 letters, numbers or underscores."
                  error={usernameError || (usernameTaken && 'Username already taken.')}
                />
              </div>
              <BirthDateFields
                id="auth-birth-date"
                issue={birthDateIssue}
                onChange={birthDateIssue ? () => setFieldError(null) : undefined}
              />
            </>
          )}
          <button className="auth-page-button auth-page-submit" type="submit" disabled={loading || !!pending}>
            {pending === 'email' ? 'Please wait…' : title}
          </button>
        </form>

        {
          <>
            <div className="auth-page-divider">or</div>
            <button className="auth-page-button auth-page-google" type="button" onClick={handleGoogle} disabled={loading || !!pending}>
              <img src={googleLogo} alt="" width="18" height="18" />
              {pending === 'google' ? 'Opening Google…' : isSignUp ? 'Sign up with Google' : 'Continue with Google'}
            </button>
          </>
        }

        {visibleError && <p className="auth-page-error auth-page-message" role="alert">{visibleError}</p>}
        {confirmationSent && <p className="auth-page-message" role="status">Check your email to confirm your account.</p>}

        <p className="auth-page-switch">
          {isSignUp ? 'Already have an account?' : 'New to Wagerly?'}{' '}
          <Link to={authLink(isSignUp ? SIGN_IN_PATH : SIGN_UP_PATH, returnTo)} replace>
            {isSignUp ? 'Sign in' : 'Create account'}
          </Link>
        </p>
      </main>
    </div>
  );
}
