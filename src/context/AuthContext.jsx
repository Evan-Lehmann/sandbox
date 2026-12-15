import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { SIGN_IN_PATH } from '../lib/authRoutes';

const AuthContext = createContext(undefined);

function readProfile(userId) {
  return supabase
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
  const hasGoogleIdentity = user?.app_metadata?.provider === 'google'
    || user?.app_metadata?.providers?.includes('google')
    || user?.identities?.some((identity) => identity.provider === 'google');

  const loadAccount = useCallback(async () => {
    try {
      const [profileResult, setupResult] = await Promise.all([
        readProfile(accountId),
        supabase.rpc('google_profile_pending'),
      ]);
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
  }, [accountId, hasGoogleIdentity]);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAccount((current) => current?.userId === nextSession?.user?.id ? current : null);
      setLoading(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!accountId) return;
    let cancelled = false;
    loadAccount().then((result) => {
      if (!cancelled) setAccount(result);
    });
    return () => { cancelled = true; };
  }, [accountId, loadAccount]);

  const signUp = (email, password, username, dateOfBirth) =>
    supabase.auth.signUp({
      email,
      password,
      options: { data: { username, date_of_birth: dateOfBirth } },
    });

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

  const profile = account?.userId === accountId ? account.profile : null;
  const value = {
    session,
    user,
    profile,
    balanceDollars: profile ? profile.balance_cents / 100 : 0,
    isAuthenticated: Boolean(accountId),
    loading,
    profileSetup: !accountId ? 'complete' : account?.userId === accountId ? account.status : 'loading',
    finishGoogleProfile: async (username, dateOfBirth) => {
      const result = await supabase.rpc('complete_google_profile', {
        chosen_username: username, birth_date: dateOfBirth,
      });
      if (!result.error) {
        const updated = await loadAccount();
        setAccount((current) => current?.userId === accountId ? updated : current);
        if (updated.status === 'pending') {
          return { error: { message: 'Could not confirm your account setup. Please refresh and try again.' } };
        }
      }
      return result;
    },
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
