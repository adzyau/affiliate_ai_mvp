'use client';

import { FormEvent, useState } from 'react';
import { useGuideDispatch, useGuideState } from '@/components/GuideStateProvider';
import { useUser } from '@/components/UserProvider';
import type { AffiliateSource, GuideContent, GuideRequest, Product } from '@/lib/types';

const toneOptions: Array<{ value: GuideRequest['tone']; label: string }> = [
  { value: 'friendly', label: 'Friendly blog' },
  { value: 'formal', label: 'Formal review' },
  { value: 'script', label: 'Video script' },
];

const defaultFormState: GuideRequest = {
  topic: '',
  source: 'ebay',
  productCount: 5,
  tone: 'friendly',
};

export function GuideForm() {
  const dispatch = useGuideDispatch();
  const guideState = useGuideState();
  const user = useUser();
  const [form, setForm] = useState(defaultFormState);
  const [message, setMessage] = useState<string | null>(null);

  const busy = guideState.loading;

  function updateForm<K extends keyof GuideRequest>(key: K, value: GuideRequest[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    if (!user) {
      setMessage('Sign in to generate and save guides.');
      return;
    }

    if (!form.topic.trim()) {
      setMessage('Enter a descriptive topic to get relevant products.');
      return;
    }

    dispatch({ type: 'set-error', payload: undefined });
    dispatch({ type: 'set-request', payload: form });
    dispatch({ type: 'set-loading', payload: { loading: true, step: 'fetching-products' } });

    try {
      const productsResp = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!productsResp.ok) {
        const errJson = await productsResp.json().catch(() => ({}));
        throw new Error(errJson.message ?? 'Unable to fetch affiliate products.');
      }

      const { products } = (await productsResp.json()) as { products: unknown };
      const typedProducts = (Array.isArray(products) ? (products as Product[]) : []).slice(
        0,
        form.productCount
      );
      dispatch({ type: 'set-products', payload: typedProducts });
      dispatch({ type: 'set-loading', payload: { loading: true, step: 'generating-guide' } });

      const guideResp = await fetch('/api/generate-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, products: typedProducts }),
      });

      if (!guideResp.ok) {
        const errJson = await guideResp.json().catch(() => ({}));
        throw new Error(errJson.message ?? 'Failed to generate guide content.');
      }

      const { guide } = (await guideResp.json()) as { guide: GuideContent };
      dispatch({ type: 'set-content', payload: guide });
      void persistGuide({ guide, products: typedProducts });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unexpected error occurred';
      dispatch({ type: 'set-error', payload: errorMessage });
      setMessage(errorMessage);
    } finally {
      dispatch({ type: 'set-loading', payload: { loading: false, step: 'idle' } });
    }
  }

  async function persistGuide({
    guide,
    products,
  }: {
    guide: GuideContent;
    products: Product[];
  }) {
    if (!user) return;

    try {
      const resp = await fetch('/api/guides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request: form, products, guide }),
      });

      if (!resp.ok) {
        const errJson = await resp.json().catch(() => ({}));
        const message = errJson.message ?? 'Guide generated, but saving to Supabase failed.';
        setMessage(message);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? `Guide generated, but save failed: ${error.message}`
          : 'Guide generated, but save failed unexpectedly.';
      setMessage(errorMessage);
      console.error(error);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 shadow-lg">
      <form className="grid gap-6 md:grid-cols-2" onSubmit={handleSubmit}>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-300" htmlFor="topic">
            Topic or use case
          </label>
          <input
            id="topic"
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950/80 px-4 py-3 text-base text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="Best solar garden lights for 2025"
            value={form.topic}
            onChange={event => updateForm('topic', event.target.value)}
            disabled={busy}
            required
          />
          <p className="mt-2 text-sm text-slate-400">
            We will use this to find matching products and tailor the guide introduction.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300" htmlFor="source">
            Affiliate source
          </label>
          <select
            id="source"
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950/80 px-4 py-3 text-base text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={form.source}
            onChange={event => updateForm('source', event.target.value as AffiliateSource)}
            disabled={busy}
          >
            <option value="ebay">eBay Australia</option>
            <option value="aliexpress">AliExpress</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300" htmlFor="productCount">
            Number of products
          </label>
          <input
            id="productCount"
            type="number"
            min={3}
            max={10}
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950/80 px-4 py-3 text-base text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={form.productCount}
            onChange={event => updateForm('productCount', Number(event.target.value))}
            disabled={busy}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300" htmlFor="tone">
            Tone / style
          </label>
          <select
            id="tone"
            className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950/80 px-4 py-3 text-base text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={form.tone}
            onChange={event => updateForm('tone', event.target.value as GuideRequest['tone'])}
            disabled={busy}
          >
            {toneOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-base font-medium text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
            disabled={busy}
          >
            {busy
              ? guideState.step === 'fetching-products'
                ? 'Fetching products...'
                : 'Generating guide...'
              : 'Generate buyer guide'}
          </button>
        </div>

        {message && (
          <div className="md:col-span-2 rounded-lg border border-red-700/80 bg-red-900/30 px-4 py-3 text-sm text-red-200">
            {message}
          </div>
        )}
      </form>
    </section>
  );
}
