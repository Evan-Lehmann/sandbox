import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { SIGN_IN_PATH } from '../lib/authRoutes';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileSetup, setProfileSetup] = useState({ userId: null, status: 'loading' });

  const fetchProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null);
      return;
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, balance_cents, date_of_birth, created_at')
      .eq('id', userId)
      .single();

    if (!error) setProfile(data);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) fetchProfile(session.user.id);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, [fetchProfile]);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId || session.user.is_anonymous) return;
    let cancelled = false;
    supabase.rpc('google_profile_pending').then(({ data, error }) => {
      if (!cancelled) setProfileSetup({ userId, status: error ? 'error' : data ? 'pending' : 'complete' });
    });
    return () => { cancelled = true; };
  }, [session?.user?.id, session?.user?.is_anonymous]);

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

  const refreshProfile = () => fetchProfile(session?.user?.id);

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    balanceDollars: profile ? profile.balance_cents / 100 : 0,
    isAuthenticated: Boolean(session?.user && !session.user.is_anonymous),
    loading,
    profileSetup: !session?.user || session.user.is_anonymous
      ? 'complete'
      : profileSetup.userId === session.user.id ? profileSetup.status : 'loading',
    finishGoogleProfile: async (username, dateOfBirth) => {
      const result = await supabase.rpc('complete_google_profile', {
        chosen_username: username, birth_date: dateOfBirth,
      });
      if (!result.error) {
        await fetchProfile(session.user.id);
        setProfileSetup({ userId: session.user.id, status: 'complete' });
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
