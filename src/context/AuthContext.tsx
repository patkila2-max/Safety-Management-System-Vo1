import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, Profile } from '../lib/supabase';

interface AuthContextType {
  user: any;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // Set a max timeout of 3 seconds to avoid infinite loading
    const maxTimeout = setTimeout(() => {
      if (mounted) {
        console.warn('Auth initialization timeout - proceeding');
        setLoading(false);
      }
    }, 3000);

    // Listen for auth changes (this also loads current session)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;

        if (session?.user) {
          setUser(session.user);
          try {
            const { data: p } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .maybeSingle();
            if (mounted) {
              setProfile(p as Profile | null);
            }
          } catch (err) {
            console.error('Profile load error:', err);
          }
        } else {
          setUser(null);
          setProfile(null);
        }

        if (mounted) {
          clearTimeout(maxTimeout);
          setLoading(false);
        }
      }
    );

    // Also check initial session in case onAuthStateChange doesn't fire
    (async () => {
      if (!mounted) return;
      try {
        const { data } = await supabase.auth.getSession();
        if (mounted) {
          if (data.session?.user) {
            setUser(data.session.user);
            const { data: p } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', data.session.user.id)
              .maybeSingle();
            if (mounted) {
              setProfile(p as Profile | null);
            }
          }
          clearTimeout(maxTimeout);
          setLoading(false);
        }
      } catch (err) {
        console.error('Session check error:', err);
        if (mounted) {
          clearTimeout(maxTimeout);
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
      clearTimeout(maxTimeout);
      subscription?.unsubscribe();
    };
  }, []);

  async function signUp(email: string, password: string, fullName: string) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    if (data.user) {
      // Create profile
      const { error: pErr } = await supabase.from('profiles').insert([{
        id: data.user.id,
        full_name: fullName,
        email,
      }]);
      if (pErr) throw pErr;

      // Refresh local profile state so the app doesn't flash the ProfileSetup screen
      const { data: p } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();
      setProfile(p as Profile | null);
      setUser(data.user);
    }
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
