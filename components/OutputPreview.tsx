'use client';

import { useGuideState } from '@/components/GuideStateProvider';

export function OutputPreview() {
  const state = useGuideState();

  if (!state.content && !state.loading) {
    return (
      <section className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-slate-400">
        <p className="text-base font-medium text-slate-200">Preview will appear here.</p>
        <p className="mt-2 text-sm text-slate-400">
          Run a generation to review product summaries, comparison tables, and copy-ready sections.
        </p>
      </section>
    );
  }

  if (state.loading || !state.content) {
    return (
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-slate-300">
        <p className="text-base font-medium text-slate-100">
          {state.step === 'fetching-products' ? 'Pulling affiliate products...' : 'Drafting guide with GPT...'}
        </p>
        <p className="mt-2 text-sm text-slate-400">
          This may take up to 20 seconds depending on marketplace latency.
        </p>
      </section>
    );
  }

  const { title, intro, sections, comparisonTable, conclusion } = state.content;
  const hasComparisonTable = Array.isArray(comparisonTable) && comparisonTable.length > 0;

  return (
    <section className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-[0.4em] text-primary-dark">Generated draft</p>
        <h2 className="text-2xl font-semibold text-white">{title}</h2>
        <p className="text-sm text-slate-300">{intro}</p>
      </header>

      <div className="space-y-4">
        {sections.map(section => (
          <article key={section.productId} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-6">
            <h3 className="text-xl font-semibold text-slate-100">{section.heading}</h3>
            <p className="mt-2 text-sm text-slate-300">{section.summary}</p>

            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-green-300">Pros</p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-200">
                  {section.pros.map(pro => (
                    <li key={pro}>{pro}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-red-300">Cons</p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-200">
                  {section.cons.map(con => (
                    <li key={con}>{con}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
              <span>Approx. price: {section.price}</span>
              <a
                href={section.affiliateUrl}
                className="rounded-md bg-primary px-3 py-1 text-sm font-medium text-white hover:bg-primary-dark"
                target="_blank"
                rel="noreferrer"
              >
                View offer
              </a>
            </div>
          </article>
        ))}
      </div>

      {hasComparisonTable && (
        <div className="overflow-x-auto rounded-xl border border-slate-800/80 bg-slate-950/60">
          <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-200">
            <thead className="bg-slate-900/70 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                {Object.keys(comparisonTable[0] ?? {}).map(key => (
                  <th key={key} className="px-4 py-3 font-semibold">
                    {key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {comparisonTable.map((row, index) => (
                <tr key={index} className="hover:bg-slate-900/50">
                  {Object.values(row).map((value, idx) => (
                    <td key={idx} className="px-4 py-3 text-xs text-slate-300">
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <footer className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-6">
        <h3 className="text-lg font-semibold text-white">Which one should you choose?</h3>
        <p className="mt-2 text-sm text-slate-300">{conclusion}</p>
      </footer>
    </section>
  );
}
