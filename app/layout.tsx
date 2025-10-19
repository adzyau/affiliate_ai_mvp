import type { Metadata } from 'next';
import './globals.css';
import { AppHeader } from '@/components/AppHeader';
import { Providers } from '@/components/Providers';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Affiliate AI MVP',
  description: 'Generate AI-powered buyer guides with affiliate products.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = getSupabaseServerClient();
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <Providers user={session?.user ?? null}>
          <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-10">
            <AppHeader />
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
