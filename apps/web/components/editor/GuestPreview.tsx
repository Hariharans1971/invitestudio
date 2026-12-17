"use client";

import { useState } from "react";
import type { InvitationContent, TemplateSummary } from "@/lib/api";
import { GreetingCard } from "@/components/card/GreetingCard";
import { InvitationEnvelope } from "@/components/card/InvitationEnvelope";

/**
 * Guest-view preview renderer used in the editor (/create).
 * Lightweight: pure CSS/SVG, no heavy 3D libraries (NFR-PERF-001).
 */
export function GuestPreview({
  content,
  template,
  device,
  language = "en",
  opened: initialOpened = true,
}: {
  content: InvitationContent;
  template: TemplateSummary | null;
  device: "mobile" | "desktop";
  language?: "en" | "ta";
  opened?: boolean;
}) {
  const [envelopeOpen, setEnvelopeOpen] = useState(initialOpened);

  return (
    <div className="flex flex-col items-center">
      {/* Envelope / Card state preview toggle */}
      <div className="mb-2.5 flex items-center gap-1 rounded-full border border-[var(--is-color-ink-800)]/15 bg-[var(--is-color-paper-0)] p-0.5 text-[11px]">
        <button
          type="button"
          onClick={() => setEnvelopeOpen(false)}
          aria-pressed={!envelopeOpen}
          className={`rounded-full px-2.5 py-1 transition-colors ${
            !envelopeOpen
              ? "bg-[var(--is-color-maroon-800)] text-[var(--is-color-paper-50)]"
              : "text-[var(--is-color-ink-700)] hover:text-[var(--is-color-ink-950)]"
          }`}
        >
          Sealed envelope
        </button>
        <button
          type="button"
          onClick={() => setEnvelopeOpen(true)}
          aria-pressed={envelopeOpen}
          className={`rounded-full px-2.5 py-1 transition-colors ${
            envelopeOpen
              ? "bg-[var(--is-color-maroon-800)] text-[var(--is-color-paper-50)]"
              : "text-[var(--is-color-ink-700)] hover:text-[var(--is-color-ink-950)]"
          }`}
        >
          Open card
        </button>
      </div>

      {/* Device frame */}
      <div
        className={`mx-auto transition-all duration-300 ${
          device === "mobile"
            ? "w-[336px] rounded-[30px] border-[6px] border-[var(--is-color-ink-900)]/85 bg-[var(--is-color-paper-100)] p-2 shadow-[0_22px_50px_rgba(20,16,12,0.2)]"
            : "w-full max-w-xl"
        }`}
      >
        {!envelopeOpen ? (
          <div className="rounded-[20px] bg-[var(--is-color-paper-100)] px-3 py-6">
            <InvitationEnvelope
              content={content}
              template={template}
              language={language}
              compact
              onOpen={() => setEnvelopeOpen(true)}
            />
          </div>
        ) : (
          <GreetingCard
            content={content}
            template={template}
            language={language}
            compact={device === "mobile"}
            animateReveal
          />
        )}
      </div>
    </div>
  );
}
