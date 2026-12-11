import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authDestination, authLink, SIGN_IN_PATH, SIGN_UP_PATH } from '../lib/authRoutes';
import googleLogo from '../assets/google.svg';
import wordmark from '../assets/wagerly-wordmark.png';
import './GuestHomePage.css';
import './AuthPage.css';

const GOOGLE_RETURN_KEY = 'wagerly.googleReturnTo';
const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,15}$/;
const FIELD_HINTS = {
  email: 'Enter a valid email address.',
  password: 'Use at least 8 characters.',
  username: 'Use 3–15 letters, numbers or underscores.',
  birthDate: 'Enter a valid date of birth.',
};

function readGoogleReturnTo() {
  try {
    return sessionStorage.getItem(GOOGLE_RETURN_KEY);
  } catch {
    return null;
  }
}

function storeGoogleReturnTo(path) {
  try {
    if (path) sessionStorage.setItem(GOOGLE_RETURN_KEY, path);
    else sessionStorage.removeItem(GOOGLE_RETURN_KEY);
  } catch {
    // Sign-in can still return to the homepage if browser storage is unavailable.
  }
}

function isOldEnough(date) {
  const birthday = new Date(`${date}T00:00:00`);
  const today = new Date();
  const yearDifference = today.getFullYear() - birthday.getFullYear();
  const birthdayPassed = today.getMonth() > birthday.getMonth() ||
    (today.getMonth() === birthday.getMonth() && today.getDate() >= birthday.getDate());
  return yearDifference > 18 || (yearDifference === 18 && birthdayPassed);
}

function FieldHint({ id, hint, error }) {
  if (error) return <p id={id} className="auth-page-error" role="alert">{error}</p>;
  if (hint) return <p id={id} className="auth-page-hint">{hint}</p>;
  return null;
}

export default function AuthPage({ mode }) {
  const { user, loading, signUp, signIn, signInWithGoogle, isUsernameAvailable } = useAuth();
  const [params] = useSearchParams();
  const { hash } = useLocation();
  const isSignUp = mode === 'signup';
  const title = isSignUp ? 'Create account' : 'Sign in';
  const headingRef = useRef(null);
  const [googleReturnTo] = useState(() => isSignUp ? null : readGoogleReturnTo());
  const returnTo = authDestination(params.get('returnTo') ?? googleReturnTo);
  const [username, setUsername] = useState('');
  const [usernameCheck, setUsernameCheck] = useState(null);
  const [fieldError, setFieldError] = useState(null);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState(() => {
    const callbackError = params.has('error') || new URLSearchParams(hash.slice(1)).has('error');
    return !isSignUp && callbackError
      ? 'Google sign-in couldn’t finish. Use the verified email on your Wagerly account, or create an account below.'
      : '';
  });
  const [confirmationSent, setConfirmationSent] = useState(false);
  const usernameTaken = usernameCheck?.username === username && usernameCheck.available === false;
  const emailError = fieldError?.name === 'email' ? fieldError.message : null;
  const passwordError = fieldError?.name === 'password' ? fieldError.message : null;
  const usernameError = fieldError?.name === 'username' ? fieldError.message : null;
  const birthDateError = fieldError?.name === 'birthDate' ? fieldError.message : null;

  useEffect(() => {
    headingRef.current?.focus();
  }, [isSignUp]);

  useEffect(() => {
    if (!isSignUp && !loading && user && !user.is_anonymous) storeGoogleReturnTo(null);
  }, [isSignUp, loading, user]);

  useEffect(() => {
    if (!isSignUp || !USERNAME_PATTERN.test(username)) return;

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
    setConfirmationSent(false);
    setFieldError(null);

    const formElement = event.currentTarget;
    function showFieldError(input, message) {
      setFieldError({ name: input.name, message });
      input.focus();
    }

    const invalidInput = Array.from(formElement.elements).find((input) => input.willValidate && !input.validity.valid);
    if (invalidInput) {
      const { valueMissing, badInput } = invalidInput.validity;
      const message = valueMissing && !badInput ? 'Required.' : FIELD_HINTS[invalidInput.name];
      showFieldError(invalidInput, message);
      return;
    }

    const form = new FormData(formElement);
    const email = form.get('email').trim();
    const password = form.get('password');
    const birthDate = form.get('birthDate');

    if (isSignUp && usernameTaken) {
      showFieldError(formElement.elements.username, 'Username already taken.');
      return;
    }
    if (isSignUp && !isOldEnough(birthDate)) {
      showFieldError(formElement.elements.birthDate, 'You must be 18 or older.');
      return;
    }

    setPending('email');
    try {
      const { data, error: authError } = isSignUp
        ? await signUp(email, password, username, birthDate)
        : await signIn(email, password);

      if (authError) setError(authError.message);
      else if (isSignUp && !data.session) setConfirmationSent(true);
    } catch {
      setError('We couldn’t reach Wagerly. Try again.');
    } finally {
      setPending(null);
    }
  }

  async function handleGoogle() {
    setPending('google');
    setError('');

    try {
      storeGoogleReturnTo(returnTo);
      const { error: authError } = await signInWithGoogle();
      if (!authError) return;
    } catch {
      // Fall back to email if the OAuth redirect cannot start.
    }
    storeGoogleReturnTo(null);
    setError('Google sign-in is unavailable. You can still sign in with email.');
    setPending(null);
  }

  if (!loading && user && !user.is_anonymous) {
    return <Navigate to={returnTo} replace />;
  }

  return (
    <div className="guest-home">
      <header className="guest-home-wrap guest-home-header">
        <Link className="guest-home-wordmark" to="/" aria-label="Wagerly home">
          <img src={wordmark} alt="Wagerly.gg" />
        </Link>
      </header>
      <main className="auth-page-content">
        <h1 ref={headingRef} tabIndex={-1}>{title}</h1>
        <form
          className="auth-page-form"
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
                <label htmlFor="auth-username">Username</label>
                <input
                  id="auth-username"
                  name="username"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-describedby="auth-username-hint"
                  aria-invalid={!!usernameError || usernameTaken || undefined}
                  value={username}
                  onChange={(event) => setUsername(event.target.value.replace(/\s/g, ''))}
                  pattern="[A-Za-z0-9_]{3,15}"
                  maxLength={15}
                  required
                />
                <FieldHint
                  id="auth-username-hint"
                  hint="3–15 letters, numbers or underscores."
                  error={usernameError || (usernameTaken && 'Username already taken.')}
                />
              </div>
              <div className="auth-page-field">
                <label htmlFor="auth-birth-date">Date of birth</label>
                <input
                  id="auth-birth-date"
                  name="birthDate"
                  type="date"
                  autoComplete="bday"
                  aria-describedby="auth-birth-date-hint"
                  aria-invalid={!!birthDateError || undefined}
                  required
                />
                <FieldHint id="auth-birth-date-hint" hint="You must be 18 or older." error={birthDateError} />
              </div>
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
              {pending === 'google' ? 'Opening Google…' : 'Continue with Google'}
            </button>
          </>
        }

        {error && <p className="auth-page-error auth-page-message" role="alert">{error}</p>}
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
