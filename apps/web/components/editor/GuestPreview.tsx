"use client";

import { useState } from "react";
import type { InvitationContent, TemplateSummary } from "@/lib/api";
import { GreetingCard } from "@/components/card/GreetingCard";
import { InvitationEnvelope } from "@/components/card/InvitationEnvelope";

/**
 * Guest-view preview renderer used in /studio and /create.
 * Supports Canva-style direct click-to-edit on the card when `editable` is true.
 */
export function GuestPreview({
  content,
  template,
  device,
  language = "en",
  opened: initialOpened = true,
  editable = false,
  localPhoto, onEditContent, page, onPage,
}: {
  localPhoto?:string; page?:number; onPage?:(page:number)=>void;
  content: InvitationContent;
  template: TemplateSummary | null;
  device: "mobile" | "desktop";
  language?: "en" | "ta";
  opened?: boolean;
  editable?: boolean;
  onEditContent?: (patch: Partial<InvitationContent>) => void;
}) {
  const [envelopeOpen, setEnvelopeOpen] = useState(initialOpened);

  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 flex items-center gap-1 rounded-full border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-0)] p-0.5 text-xs">
        <button
          type="button"
          onClick={() => setEnvelopeOpen(false)}
          aria-pressed={!envelopeOpen}
          className={`rounded-full px-3 py-1 font-medium transition-colors ${
            !envelopeOpen
              ? "bg-[var(--is-color-terracotta-600)] text-white"
              : "text-[var(--is-color-ink-700)] hover:text-[var(--is-color-ink-950)]"
          }`}
        >
          Sealed envelope
        </button>
        <button
          type="button"
          onClick={() => setEnvelopeOpen(true)}
          aria-pressed={envelopeOpen}
          className={`rounded-full px-3 py-1 font-medium transition-colors ${
            envelopeOpen
              ? "bg-[var(--is-color-terracotta-600)] text-white"
              : "text-[var(--is-color-ink-700)] hover:text-[var(--is-color-ink-950)]"
          }`}
        >
          Open card
        </button>
      </div>

      <div
        className={`mx-auto transition-all duration-300 ${
          device === "mobile"
            ? "w-full max-w-[360px] rounded-[28px] border-4 border-[var(--is-color-ink-950)] bg-[var(--is-color-paper-100)] p-2.5 shadow-xl"
            : "w-full max-w-[460px]"
        }`}
      >
        {!envelopeOpen ? (
          <div className="rounded-[18px] bg-[var(--is-color-paper-100)] px-3 py-5">
            <InvitationEnvelope
              content={content}
              template={template}
              language={language}
              compact
              onOpen={() => setEnvelopeOpen(true)}
            />
          </div>
        ) : (
          <GreetingCard localPhoto={localPhoto} page={page} onPage={onPage}
            content={content}
            template={template}
            language={language}
            compact={device === "mobile"}
            animateReveal
            editable={editable}
            onEditContent={onEditContent}
          />
        )}
      </div>
    </div>
  );
}
