import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { createSessionDataClient, supabase } from '../lib/supabase';
import { SIGN_IN_PATH } from '../lib/authRoutes';

const AuthContext = createContext(undefined);
const ACCOUNT_REQUEST_TIMEOUT_MS = 10000;

async function runAccountRequest(request, controller = new AbortController()) {
  const { signal } = controller;
  let onAbort;
  const interrupted = new Promise((_, reject) => {
    onAbort = () => reject(signal.reason);
    signal.addEventListener('abort', onAbort, { once: true });
  });
  const timeout = window.setTimeout(() => {
    controller.abort(new DOMException('The account request timed out', 'TimeoutError'));
  }, ACCOUNT_REQUEST_TIMEOUT_MS);
  try {
    return await Promise.race([request(signal), interrupted]);
  } finally {
    window.clearTimeout(timeout);
    signal.removeEventListener('abort', onAbort);
  }
}

function readProfile(userId, client = supabase) {
  return client
    .from('profiles')
    .select('id, username, balance_cents, date_of_birth, created_at')
    .eq('id', userId)
    .maybeSingle();
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [account, setAccount] = useState(null);
  const user = session?.user ?? null;
  const accountId = user && !user.is_anonymous ? user.id : null;
  const accessToken = session?.access_token;
  const needsAccountCheck = !!accountId && account?.userId !== accountId;
  const hasGoogleIdentity = user?.app_metadata?.provider === 'google'
    || user?.app_metadata?.providers?.includes('google')
    || user?.identities?.some((identity) => identity.provider === 'google');

  const loadAccount = useCallback(async (controller) => {
    try {
      // The auth event already supplied a token. These queries can skip the SDK's session lookup.
      const client = createSessionDataClient(accessToken);
      const [profileResult, setupResult] = await runAccountRequest((signal) => Promise.all([
        readProfile(accountId, client).abortSignal(signal),
        hasGoogleIdentity
          ? client.rpc('google_profile_pending').abortSignal(signal)
          : { data: false, error: null },
      ]), controller);
      const profile = profileResult.error ? null : profileResult.data;
      const hasUsername = Boolean(profile?.username?.trim());

      if (setupResult.error || typeof setupResult.data !== 'boolean') {
        return { userId: accountId, profile, status: 'error' };
      }
      // Recheck the profile so an OAuth session alone never opens the lobby.
      if (setupResult.data || (hasGoogleIdentity && !profileResult.error && (!hasUsername || !profile?.date_of_birth))) {
        return { userId: accountId, profile, status: 'pending' };
      }
      return { userId: accountId, profile, status: hasUsername ? 'complete' : 'error' };
    } catch {
      return { userId: accountId, profile: null, status: 'error' };
    }
  }, [accountId, accessToken, hasGoogleIdentity]);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAccount((current) => current?.userId === nextSession?.user?.id ? current : null);
      setLoading(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!needsAccountCheck) return;
    const controller = new AbortController();
    let cancelled = false;
    loadAccount(controller).then((result) => {
      if (!cancelled) setAccount(result);
    });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [needsAccountCheck, loadAccount]);

  const signUp = (email, password, username, dateOfBirth) =>
    runAccountRequest(() => supabase.auth.signUp({
      email,
      password,
      options: { data: { username, date_of_birth: dateOfBirth } },
    }));

  const signIn = (email, password) =>
    supabase.auth.signInWithPassword({ email, password });

  const signInWithGoogle = () =>
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: new URL(SIGN_IN_PATH, window.location.origin).href },
    });

  const signOut = () => supabase.auth.signOut();

  const isUsernameAvailable = useCallback(async (username) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .ilike('username', username.replaceAll('_', '\\_'))
      .maybeSingle();

    if (error) return null;
    return !data;
  }, []);

  async function refreshProfile() {
    if (!accountId) return;
    const { data, error } = await readProfile(accountId);
    if (!error && data) {
      setAccount((current) => current?.userId === accountId ? { ...current, profile: data } : current);
    }
  }

  async function confirmGoogleProfile() {
    const updated = await loadAccount();
    if (updated.status === 'complete') {
      setAccount((current) => current?.userId === accountId ? updated : current);
      return { error: null };
    }
    if (updated.status === 'pending') {
      return { error: { message: 'Your account setup still needs to be saved. Try again.' } };
    }
    return {
      needsVerification: true,
      error: { message: 'We couldn’t confirm your account setup. Check again to continue.' },
    };
  }

  async function finishGoogleProfile(username, dateOfBirth) {
    try {
      const client = createSessionDataClient(accessToken);
      const result = await runAccountRequest((signal) => client.rpc('complete_google_profile', {
        chosen_username: username, birth_date: dateOfBirth,
      }).abortSignal(signal));
      const alreadyCompleted = /^(Account setup is not required|Account setup has already been completed)$/.test(result.error?.message);
      if (result.error && result.status >= 400 && result.status < 500 && !alreadyCompleted) return result;
    } catch {
      // A lost response can leave a completed profile in the database.
    }
    return confirmGoogleProfile();
  }

  const profile = account?.userId === accountId ? account.profile : null;
  const value = {
    session,
    user,
    profile,
    balanceDollars: profile ? profile.balance_cents / 100 : 0,
    isAuthenticated: Boolean(accountId),
    loading,
    profileSetup: !accountId ? 'complete' : account?.userId === accountId ? account.status : 'loading',
    retryAccountCheck: () => setAccount(null),
    confirmGoogleProfile,
    finishGoogleProfile,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    isUsernameAvailable,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
