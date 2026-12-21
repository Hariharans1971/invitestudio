"use client";

import { useEffect, useState } from "react";
import { api, type InvitationContent, type TemplateSummary } from "@/lib/api";
import {folios} from "@/lib/folio";
import {Specimen} from "@/components/PressLibrary";
import { Field } from "@/components/editor/EditorFields";

export function AppearancePanel({
  content,
  update,
  templates,
  onSwitch,
}: {
  content: InvitationContent;
  update: (p: Partial<InvitationContent>) => void;
  templates: TemplateSummary[];
  onSwitch: () => void;
}) {
  const template = templates.find((t) => t.id === content.appearance.templateId) ?? templates[0];
  if (!template) return null;
  return (
    <div className="space-y-5 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6" data-field="appearance">
      <Field label="Design" fieldPath="appearance.templateId">
        <button type="button" onClick={onSwitch} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
          Switch design — keeps your content
        </button>
      </Field>
      <Field label="Palette" fieldPath="appearance.paletteId">
        <div className="flex flex-wrap gap-2">
          {template.palettes.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => update({ appearance: { ...content.appearance, paletteId: p.id } })}
              aria-pressed={content.appearance.paletteId === p.id}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${
                content.appearance.paletteId === p.id ? "border-[var(--is-color-ink-900)]" : "border-[var(--is-color-ink-800)]/20"
              }`}
            >
              <span className="h-4 w-4 rounded-full" style={{ background: p.fg, border: `2px solid ${p.bg}` }} />
              {p.name}
            </button>
          ))}
        </div>
      </Field>
      {template.typographies.length>1&&<Field label="Typography" fieldPath="appearance.typographyId" hint="Curated high-contrast typography pairings">
        <div className="flex flex-wrap gap-2">
          {template.typographies.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => update({ appearance: { ...content.appearance, typographyId: t.id } })}
              aria-pressed={content.appearance.typographyId === t.id}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                content.appearance.typographyId === t.id ? "border-[var(--is-color-ink-900)]" : "border-[var(--is-color-ink-800)]/20"
              }`}
            >
              {t.id==="classic"?"Classic serif":"Original"}
            </button>
          ))}
        </div>
      </Field>}
      {template.animations.length>1&&<Field label="Opening animation" fieldPath="appearance.animationId" hint="Guests with reduced-motion settings always get a calm version">
        <div className="flex flex-wrap gap-2">
          {template.animations.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => update({ appearance: { ...content.appearance, animationId: a.id } })}
              aria-pressed={content.appearance.animationId === a.id}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                content.appearance.animationId === a.id ? "border-[var(--is-color-ink-900)]" : "border-[var(--is-color-ink-800)]/20"
              }`}
            >
              {a.id==="simple"?"Show card directly":folios.includes(template.id)?"Photo story":"Open envelope"}
            </button>
          ))}
        </div>
      </Field>}
    </div>
  );
}

export function SwitchModal({
  templates,
  invitationId,
  onClose,
  onSwitched,
}: {
  content: InvitationContent;
  templates: TemplateSummary[];
  invitationId: string | null;
  onClose: () => void;
  onSwitched: (content: InvitationContent, invitationId: string | null) => void;
}) {
  const [target, setTarget] = useState<string | null>(null);
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof api.switchPreview>>["preview"] | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!target || !invitationId) {
      setPreview(null);
      return;
    }
    let cancelled = false;
    api.switchPreview(invitationId, target)
      .then((r) => !cancelled && setPreview(r.preview))
      .catch(() => !cancelled && setPreview(null));
    return () => {
      cancelled = true;
    };
  }, [target, invitationId]);

  async function confirm() {
    if (!target || !invitationId) return;
    setBusy(true);
    try {
      const { invitation } = await api.switchTemplate(invitationId, target);
      onSwitched(invitation.content!, invitation.id);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Switch failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--is-color-ink-950)]/40 p-4" role="dialog" aria-modal="true" aria-label="Switch design">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[14px] bg-[var(--is-color-paper-50)] p-6">
        <div className="flex items-start justify-between">
          <h2 className="font-display text-2xl">Switch design</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="min-h-11 min-w-11 rounded-full text-xl hover:bg-[var(--is-color-paper-200)]">×</button>
        </div>
        <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">
          Your names, ceremonies, venues and photos carry over. Nothing is re-entered.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {templates.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTarget(t.id)}
              aria-pressed={target === t.id}
              className={`rounded-[10px] border p-4 text-left ${
                target === t.id ? "border-[var(--is-color-terracotta-600)] bg-[#fdf3ee]" : "border-[var(--is-color-ink-800)]/15 bg-white"
              }`}
            >
              <div className="mx-auto mb-2 max-w-32"><Specimen id={t.id} category={t.category}/></div>
              <span className="font-display">{t.name}</span>
              <span className="mt-1 block text-xs text-[var(--is-color-ink-600)]">
                {t.photoSlots.length} photo slot{t.photoSlots.length === 1 ? "" : "s"}
                {t.supportsWishes ? " - wishes" : ""}
              </span>
            </button>
          ))}
        </div>
        {preview && (
          <div className="mt-5 rounded-[10px] bg-[var(--is-color-paper-200)] p-4 text-sm">
            {preview.crossCategory && (
              <p className="mb-2 font-medium text-[var(--is-color-semantic-warning)]">
                ⚠ This design is for a different occasion type. Your content is preserved, but check the preview carefully.
              </p>
            )}
            {preview.blockedPostPayment && (
              <p className="mb-2 font-medium text-[var(--is-color-semantic-danger)]">
                This invitation is already published. A different occasion category requires a new invitation (and its own payment). Duplicate the draft instead.
              </p>
            )}
            {preview.preservedPhotos.length > 0 && (
              <p className="mb-1 text-[var(--is-color-ink-700)]">
                {preview.preservedPhotos.length} photo{preview.preservedPhotos.length === 1 ? "" : "s"} will be kept but not shown in this design.
              </p>
            )}
            {preview.preservedHidden.length > 0 && (
              <p className="text-[var(--is-color-ink-700)]">
                Hidden in this design (preserved): {preview.preservedHidden.join(", ")}
              </p>
            )}
            {!preview.crossCategory && preview.preservedPhotos.length === 0 && preview.preservedHidden.length === 0 && (
              <p className="text-[var(--is-color-semantic-success)]">✓ Everything carries over cleanly.</p>
            )}
          </div>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={!target || busy || preview?.blockedPostPayment === true}
            className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)] disabled:opacity-50"
          >
            {busy ? "Switching…" : "Use this design"}
          </button>
        </div>
      </div>
    </div>
  );
}
