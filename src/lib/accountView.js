// Choose the first account-specific screen only after the session check settles.
export function resolveAccountView({ sessionStatus, profileSetup, setupObserved }) {
  if (sessionStatus === 'initializing' || sessionStatus === 'loading') return 'checking';
  if (sessionStatus === 'guest') return 'guest';
  if (sessionStatus !== 'verified') return 'error';

  if (profileSetup === 'complete') return 'ready';
  if (profileSetup === 'pending' || setupObserved) return 'setup';
  return profileSetup === 'loading' ? 'checking' : 'error';
}
