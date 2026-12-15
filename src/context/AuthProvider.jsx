import { useEffect, useState, useCallback, useRef } from 'react';
import { AuthContext } from './AuthContext';
import { checkSessionUser, createSessionDataClient, supabase } from '../lib/supabase';
import { SIGN_IN_PATH, storeGoogleReturn } from '../lib/authRoutes';

const ACCOUNT_REQUEST_TIMEOUT_MS = 10000;
const GOOGLE_SETUP_PENDING_KEY = 'wagerly.pendingGoogleSetup';

function readSetupPreview() {
  try {
    const userId = sessionStorage.getItem(GOOGLE_SETUP_PENDING_KEY);
    return userId ? { userId, profile: null } : null;
  } catch {
    return null;
  }
}

function rememberPendingSetup(userId) {
  try {
    if (userId) sessionStorage.setItem(GOOGLE_SETUP_PENDING_KEY, userId);
    else sessionStorage.removeItem(GOOGLE_SETUP_PENDING_KEY);
  } catch {
    // Storage is only a hint for showing the form while the account is checked.
  }
}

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

function isMissingGoogleProfileDetails(profile) {
  return !profile?.username?.trim() || !profile?.date_of_birth;
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(null);
  const [sessionCheck, setSessionCheck] = useState(null);
  const [account, setAccount] = useState(null);
  const [setupPreview, setSetupPreview] = useState(readSetupPreview);
  const activeAccessToken = useRef(null);
  const session = auth?.session ?? null;
  const user = session?.user ?? null;
  const accountId = user && !user.is_anonymous ? user.id : null;
  const accessToken = session?.access_token;
  const sessionStatus = accountId ? (sessionCheck?.userId === accountId ? sessionCheck.status : 'loading') : null;
  const loading = auth === null || sessionStatus === 'loading';
  const currentAccount = account?.userId === accountId ? account : null;
  const needsAccountCheck = Boolean(accountId && !currentAccount);
  const hasGoogleIdentity = user?.app_metadata?.provider === 'google'
    || user?.app_metadata?.providers?.includes('google')
    || user?.identities?.some((identity) => identity.provider === 'google');

  const loadAccount = useCallback(async (controller, onSetupPending) => {
    let profile = null;
    let setupConfirmed = false;
    try {
      // The auth event already supplied a token. These queries can skip the SDK's session lookup.
      const client = createSessionDataClient(accessToken);
      const [profileResult, setupResult] = await runAccountRequest((signal) => Promise.all([
        readProfile(accountId, client).abortSignal(signal).then((result) => {
          if (!result.error) {
            profile = result.data;
            if (hasGoogleIdentity && isMissingGoogleProfileDetails(profile)) onSetupPending?.(profile);
          }
          return result;
        }),
        hasGoogleIdentity
          ? client.rpc('google_profile_pending').abortSignal(signal).then((result) => {
            setupConfirmed = !result.error && result.data === true;
            if (setupConfirmed) onSetupPending?.(profile);
            return result;
          })
          : { data: false, error: null },
      ]), controller);

      if (setupResult.error || typeof setupResult.data !== 'boolean') {
        return { userId: accountId, profile, status: 'error' };
      }
      // Recheck the profile so an OAuth session alone never opens the lobby.
      if (setupConfirmed || (hasGoogleIdentity && !profileResult.error && isMissingGoogleProfileDetails(profile))) {
        return { userId: accountId, profile, status: 'pending' };
      }
      return { userId: accountId, profile, status: profile?.username?.trim() ? 'complete' : 'error' };
    } catch {
      return { userId: accountId, profile, status: setupConfirmed ? 'pending' : 'error' };
    }
  }, [accountId, accessToken, hasGoogleIdentity]);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      activeAccessToken.current = nextSession?.access_token ?? null;
      setAuth({ event, session: nextSession });
      setSessionCheck((current) => current?.userId === nextSession?.user?.id ? current : null);
      setAccount((current) => current?.userId === nextSession?.user?.id ? current : null);
      if (!nextSession) {
        rememberPendingSetup(null);
        storeGoogleReturn(null);
        setSetupPreview(null);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (sessionStatus !== 'loading') return;
    const controller = new AbortController();
    let cancelled = false;

    async function verifySession() {
      const status = await runAccountRequest((signal) => checkSessionUser(accountId, accessToken, signal), controller)
        .catch(() => 'error');
      if (cancelled || activeAccessToken.current !== accessToken) return;

      if (status !== 'invalid') {
        setSessionCheck({ userId: accountId, status });
        return;
      }

      // Let the SDK remove its persisted session and notify other tabs.
      await runAccountRequest(() => supabase.auth.signOut({ scope: 'local' }), controller).catch(() => {});
      if (cancelled || activeAccessToken.current !== accessToken) return;

      // Keep the rejected session out of this page even if local sign-out failed.
      activeAccessToken.current = null;
      rememberPendingSetup(null);
      storeGoogleReturn(null);
      setSetupPreview(null);
      setAccount(null);
      setAuth({ event: 'SIGNED_OUT', session: null });
    }

    void verifySession();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [accountId, accessToken, sessionStatus]);

  useEffect(() => {
    if (!needsAccountCheck) return;
    const controller = new AbortController();
    let cancelled = false;
    loadAccount(controller, (profile) => {
      if (!cancelled && !controller.signal.aborted && activeAccessToken.current === accessToken) {
        setSetupPreview({ userId: accountId, profile });
      }
    }).then((result) => {
      if (cancelled || activeAccessToken.current !== accessToken) return;
      setAccount(result);
      if (result.status === 'pending') rememberPendingSetup(accountId);
      if (result.status === 'complete') {
        rememberPendingSetup(null);
        setSetupPreview(null);
      }
    });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [accountId, accessToken, needsAccountCheck, loadAccount]);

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

  const signOut = async () => {
    const result = await supabase.auth.signOut();
    if (!result.error) storeGoogleReturn(null);
    return result;
  };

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
      if (readSetupPreview()?.userId === accountId) rememberPendingSetup(null);
      setSetupPreview((current) => current?.userId === accountId ? null : current);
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

  const preview = hasGoogleIdentity && setupPreview?.userId === accountId ? setupPreview : null;
  const profile = currentAccount ? currentAccount.profile : preview?.profile ?? null;
  const profileSetup = accountId ? currentAccount?.status ?? 'loading' : 'complete';
  const value = {
    session,
    user,
    profile,
    balanceDollars: profile ? profile.balance_cents / 100 : 0,
    isAuthenticated: sessionStatus === 'verified',
    loading,
    authEvent: auth?.event,
    sessionStatus,
    profileSetup,
    showGoogleSetup: profileSetup === 'pending' || (Boolean(preview) && profileSetup !== 'complete'),
    retryAccountCheck: () => {
      if (sessionStatus === 'error') setSessionCheck(null);
      setAccount(null);
    },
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
