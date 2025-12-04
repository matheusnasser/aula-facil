'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { Database } from '@/types/supabase';
import { useRouter } from 'next/navigation';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchProfile = async (userId: string) => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();
        
        if (error) {
          // If profile doesn't exist (PGRST116), try to create it
          if (error.code === 'PGRST116') {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
              const role = user.user_metadata?.role || 'student';
              const { error: createError } = await supabase
                .from('profiles')
                .insert({
                  id: user.id,
                  role: role,
                  full_name: user.user_metadata?.full_name || null,
                  email: user.email || '',
                  phone: user.user_metadata?.phone || null,
                  city: user.user_metadata?.city || null,
                  state: user.user_metadata?.state || null,
                } as any);

              if (!createError) {
                // Fetch the newly created profile
                const { data: newProfile } = await supabase
                  .from('profiles')
                  .select('*')
                  .eq('id', userId)
                  .single();
                
                if (newProfile) {
                  setProfile(newProfile);
                  return;
                }
              }
            }
          }
          
          console.error('Error fetching profile:', error);
          setProfile(null);
          return;
        }
        
        setProfile(data);
      } catch (err) {
        console.error('Error fetching profile:', err);
        setProfile(null);
      }
    };

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchProfile(session.user.id);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
      }
      
      // Clear local state
      setProfile(null);
      setUser(null);
      setSession(null);
      
      // Force redirect to login page
      window.location.href = '/login';
    } catch (error) {
      console.error('Error during sign out:', error);
      // Even if there's an error, try to redirect
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider value={{ session, user, profile, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

