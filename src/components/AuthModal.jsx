import { useState, useEffect, useId, useRef } from 'react';
import { X, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const USERNAME_REGEX = /^[A-Za-z0-9_]{3,15}$/;
const USERNAME_FORBIDDEN_CHARS = /[^A-Za-z0-9_]/;

function calculateAge(dobString) {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export default function AuthModal({ onClose, title, closeOnSignIn = true, initialMode = 'signin' }) {
  const { signUp, signIn, isUsernameAvailable } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fieldId = useId();
  const dialogRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  useEffect(() => {
    if (mode !== 'signup') return;

    if (!username) {
      setUsernameStatus(null);
      return;
    }

    if (USERNAME_FORBIDDEN_CHARS.test(username)) {
      setUsernameStatus('invalid');
      return;
    }

    if (username.length < 3) {
      setUsernameStatus(null);
      return;
    }

    setUsernameStatus('checking');
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const available = await isUsernameAvailable(username);
      if (available === null) {
        setUsernameStatus(null);
      } else {
        setUsernameStatus(available ? 'available' : 'taken');
      }
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [username, mode, isUsernameAvailable]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');

    if (mode === 'signup') {
      if (!USERNAME_REGEX.test(username) || usernameStatus === 'taken') {
        setError('Please choose a valid, available username.');
        return;
      }
      const age = calculateAge(dateOfBirth);
      if (age === null) {
        setError('Please enter your date of birth.');
        return;
      }
      if (age < 18) {
        setError('You must be 18 or older to create an account.');
        return;
      }
    }

    setSubmitting(true);
    const { error } =
      mode === 'signup'
        ? await signUp(email, password, username, dateOfBirth)
        : await signIn(email, password);
    setSubmitting(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (mode === 'signup') {
      setStatus('Check your email to confirm your account before signing in.');
    } else if (closeOnSignIn) {
      onClose();
    }
  };

  const usernameHint = {
    checking: { text: 'Checking availability...', color: 'var(--text-muted)' },
    available: { text: 'Username available', color: '#4ade80' },
    taken: { text: 'Username already taken', color: '#f87171' },
    invalid: { text: '3-15 characters: letters, numbers, underscore only', color: '#f87171' },
  }[usernameStatus];

  return (
    <div className="auth-modal-backdrop" onClick={onClose}>
      <div
        className="auth-modal"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title ?? 'Account'}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="auth-modal-close" onClick={onClose} aria-label="close">
          <X size={18} />
        </button>

        {title && <h2 className="auth-modal-title">{title}</h2>}

        <div className="auth-modal-tabs">
          <button
            className={`auth-modal-tab${mode === 'signin' ? ' auth-modal-tab-active' : ''}`}
            onClick={() => { setMode('signin'); setError(''); setStatus(''); }}
          >
            Sign In
          </button>
          <button
            className={`auth-modal-tab${mode === 'signup' ? ' auth-modal-tab-active' : ''}`}
            onClick={() => { setMode('signup'); setError(''); setStatus(''); }}
          >
            Sign Up
          </button>
        </div>

        <form className="auth-modal-form" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <label className="setup-label" htmlFor={`${fieldId}-username`}>Username</label>
              <div className="username-input-wrap">
                <input
                  id={`${fieldId}-username`}
                  type="text"
                  className="private-lobby-input auth-modal-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))}
                  maxLength={15}
                  required
                />
                {usernameStatus === 'available' && (
                  <Check size={16} className="username-status-icon username-status-ok" />
                )}
                {(usernameStatus === 'taken' || usernameStatus === 'invalid') && (
                  <AlertCircle size={16} className="username-status-icon username-status-bad" />
                )}
              </div>
              {usernameHint && (
                <p className="auth-modal-hint" style={{ color: usernameHint.color }}>
                  {usernameHint.text}
                </p>
              )}

              <label className="setup-label" htmlFor={`${fieldId}-date-of-birth`}>Date of Birth</label>
              <input
                id={`${fieldId}-date-of-birth`}
                type="date"
                className="private-lobby-input auth-modal-input"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                required
              />
              <p className="auth-modal-hint" style={{ color: 'var(--text-muted)' }}>
                You must be 18 or older to create an account.
              </p>
            </>
          )}

          <label className="setup-label" htmlFor={`${fieldId}-email`}>Email</label>
          <input
            id={`${fieldId}-email`}
            type="email"
            className="private-lobby-input auth-modal-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="setup-label" htmlFor={`${fieldId}-password`}>Password</label>
          <input
            id={`${fieldId}-password`}
            type="password"
            className="private-lobby-input auth-modal-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          {error && <p className="auth-modal-error">{error}</p>}
          {status && <p className="auth-modal-status">{status}</p>}

          <button className="geowager-cta auth-modal-submit" type="submit" disabled={submitting}>
            {submitting ? 'Please wait...' : mode === 'signup' ? 'Create Account' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
