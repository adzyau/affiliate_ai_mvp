'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/components/UserProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

export function AppHeader() {
  const user = useUser();
  const router = useRouter();
  const [working, setWorking] = useState(false);
  const supabase = getSupabaseBrowserClient();

  async function handleSignOut() {
    if (!supabase || !user) return;
    setWorking(true);
    await supabase.auth.signOut();
    router.refresh();
    setWorking(false);
  }

  return (
    <header className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-primary-dark">Affiliate AI</p>
        <h2 className="text-xl font-semibold text-white">Buyer Guide Generator</h2>
      </div>

      {user ? (
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <span className="max-w-[220px] truncate font-medium text-slate-100">
            {user.email ?? user.id}
          </span>
          <button
            onClick={handleSignOut}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            disabled={working}
          >
            {working ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      ) : (
        <p className="text-sm text-slate-400">Sign in or create an account below to start saving guides.</p>
      )}
    </header>
  );
}
