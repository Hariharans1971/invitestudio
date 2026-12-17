"use client";

import { useState } from "react";
import { api, type InvitationContent } from "@/lib/api";

type Tone = "traditional" | "warm" | "editorial" | "festive";
type AssistOut = Awaited<ReturnType<typeof api.assistSuggest>>["suggestion"];

export function CulturalAssistModal({
  content,
  onApply,
  onClose,
}: {
  content: InvitationContent;
  onApply: (patch: Partial<InvitationContent>) => void;
  onClose: () => void;
}) {
  const [tone, setTone] = useState<Tone>("traditional");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AssistOut | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.assistSuggest({
        category: content.category,
        names_en: content.names.en,
        names_ta: content.names.ta,
        tone,
        ceremony_names: content.ceremonies.map((c) => c.name.en || c.name.ta).filter(Boolean),
      });
      setResult(res.suggestion);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate suggestions");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--is-color-ink-950)]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cultural wording assistant"
    >
      <div className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-[16px] bg-[var(--is-color-paper-50)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">AI Cultural Assistant</p>
            <h2 className="font-display mt-1 text-2xl">Tamil &amp; English wording suggestions</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="min-h-10 min-w-10 rounded-full text-xl hover:bg-[var(--is-color-paper-200)]"
          >
            ×
          </button>
        </div>

        <p className="mt-2 text-xs text-[var(--is-color-ink-600)]">
          Nothing is applied automatically — review every suggestion before adding it to your card.
          Private guest details are never shared.
        </p>

        <div className="mt-4">
          <p className="text-xs font-semibold tracking-wider text-[var(--is-color-ink-600)] uppercase">
            Select tone
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(["traditional", "warm", "editorial", "festive"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTone(t)}
                aria-pressed={tone === t}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize ${
                  tone === t
                    ? "bg-[var(--is-color-maroon-800)] text-white"
                    : "border border-[var(--is-color-ink-800)]/20 bg-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={generate}
          disabled={loading}
          className="mt-4 w-full rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? "Preparing bilingual suggestions…" : "Suggest Tamil & English wording"}
        </button>

        {error && <p className="mt-3 text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}

        {result && (
          <div className="mt-5 space-y-4 rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-[var(--is-color-ink-600)] uppercase">
                Title suggestion
              </p>
              <p className="mt-1 font-medium">{result.titleSuggestion}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--is-color-ink-600)] uppercase">
                Family greeting (English &amp; தமிழ்)
              </p>
              <p className="mt-1">{result.greeting.en}</p>
              <p lang="ta" className="font-tamil mt-1 text-[var(--is-color-maroon-800)]">
                {result.greeting.ta}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--is-color-ink-600)] uppercase">
                Proofreading &amp; completeness
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-[var(--is-color-ink-700)]">
                {result.proofreadNotes.map((n, idx) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onApply({
                    title: content.title || result.titleSuggestion,
                    familyLines: [
                      ...content.familyLines.slice(0, 5),
                      result.familyLineSuggestion,
                    ],
                  });
                  onClose();
                }}
                className="flex-1 rounded-[8px] bg-[var(--is-color-ink-900)] px-4 py-2 text-xs font-medium text-white"
              >
                Apply title &amp; greeting to card
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 px-4 py-2 text-xs font-medium"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
