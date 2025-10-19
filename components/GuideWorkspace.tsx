'use client';

import { AuthForm } from '@/components/AuthForm';
import { GuideForm } from '@/components/GuideForm';
import { GuideHistory } from '@/components/GuideHistory';
import { OutputPreview } from '@/components/OutputPreview';
import { useUser } from '@/components/UserProvider';

export function GuideWorkspace() {
  const user = useUser();

  if (!user) {
    return (
      <div className="space-y-4">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
          <h3 className="text-lg font-semibold text-white">Create an account to generate guides</h3>
          <p className="mt-2 max-w-3xl text-slate-300">
            Use email and password to sign in. We store your generated buyer guides in Supabase so you can
            revisit them later.
          </p>
        </section>
        <AuthForm />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <GuideForm />
      <OutputPreview />
      <GuideHistory />
    </div>
  );
}
