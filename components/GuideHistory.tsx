'use client';

import { useCallback, useEffect, useState } from 'react';
import { useGuideState } from '@/components/GuideStateProvider';
import { useUser } from '@/components/UserProvider';
import type { GuideRecord } from '@/lib/types';

export function GuideHistory() {
  const user = useUser();
  const { content } = useGuideState();
  const [history, setHistory] = useState<GuideRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!user) {
      setHistory([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const resp = await fetch('/api/guides');
      if (resp.status === 401) {
        setHistory([]);
        setError('Sign in again to view your saved guides.');
        return;
      }

      if (!resp.ok) {
        const errJson = await resp.json().catch(() => ({}));
        throw new Error(errJson.message ?? 'Failed to load saved guides.');
      }

      const json = (await resp.json()) as { guides: GuideRecord[] };
      setHistory(json.guides ?? []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load saved guides.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    if (content) {
      fetchHistory();
    }
  }, [content, fetchHistory]);

  if (!user) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Saved guides</h3>
          <p className="text-sm text-slate-400">Latest drafts stored securely in Supabase.</p>
        </div>
        <button
          onClick={fetchHistory}
          className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-red-700/80 bg-red-900/30 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      {!error && history.length === 0 && !loading && (
        <p className="mt-4 rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-300">
          Generate a buyer guide to see it appear here.
        </p>
      )}

      {history.length > 0 && (
        <div className="mt-4 space-y-3">
          {history.map(item => (
            <article
              key={item.id}
              className="flex flex-col gap-2 rounded-xl border border-slate-800/70 bg-slate-950/60 p-4 text-sm text-slate-200 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-base font-semibold text-white">{item.topic}</p>
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  {item.source.toUpperCase()} - {item.tone} tone - {item.product_count} products
                </p>
              </div>
              <div className="text-xs text-slate-400">
                Saved {new Date(item.created_at).toLocaleString()}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
