'use client';

import type { User } from '@supabase/supabase-js';
import { GuideStateProvider } from '@/components/GuideStateProvider';
import { UserProvider } from '@/components/UserProvider';

export function Providers({ user, children }: { user: User | null; children: React.ReactNode }) {
  return (
    <UserProvider user={user}>
      <GuideStateProvider>{children}</GuideStateProvider>
    </UserProvider>
  );
}
