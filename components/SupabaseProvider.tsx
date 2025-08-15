'use client';

import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { Session } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState } from 'react';

type SupabaseContextType = {
  supabase: ReturnType<typeof createSupabaseBrowserClient>;
  session: Session | null;
};

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export function SupabaseProvider({ children, initialSession }: { children: React.ReactNode; initialSession: Session | null }) {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const [session, setSession] = useState(initialSession);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('SupabaseProvider: Auth state change event:', event, 'Session:', session);
      if (session?.access_token !== initialSession?.access_token) {
        router.refresh();
      }
      setSession(session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router, supabase, initialSession]);

  return (
    <SupabaseContext.Provider value={{ supabase, session }}>
      {children}
    </SupabaseContext.Provider>
  );
}

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
};
