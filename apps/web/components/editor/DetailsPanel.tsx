"use client";

import type { InvitationContent } from "@/lib/api";
import { FAMILY_LINE_SUGGESTIONS, suggestTitle } from "@/components/editor/automation";
import { BilingualInput, Field, inputCls } from "@/components/editor/EditorFields";

export function DetailsPanel({
  content,
  update,
}: {
  content: InvitationContent;
  update: (p: Partial<InvitationContent>) => void;
}) {
  return (
    <div className="space-y-5 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-6">
      <div className="flex items-end gap-2" data-field="title">
        <div className="flex-1">
          <Field label="Invitation title" hint="Shown in the browser tab and WhatsApp preview">
            <input
              value={content.title}
              onChange={(e) => update({ title: e.target.value.slice(0, 100) })}
              className={inputCls}
              maxLength={100}
            />
          </Field>
        </div>
        <button
          type="button"
          onClick={() => update({ title: suggestTitle(content.names.en || content.names.ta, content.category) })}
          className="mb-0.5 shrink-0 rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-[var(--is-color-paper-50)] px-3 py-2.5 text-xs font-medium text-[var(--is-color-maroon-800)] hover:bg-[var(--is-color-paper-100)]"
        >
          ✨ Auto-title
        </button>
      </div>
      <Field label="Names being celebrated" fieldPath="names" hint="Tamil and English — at least one is required">
        <BilingualInput value={content.names} onChange={(v) => update({ names: v })} placeholder="Karthik & Priya" label="Names" />
      </Field>
      <Field label="Family lines" fieldPath="familyLines" hint="Optional — e.g. 'weds daughter of …'. Up to 6.">
        <div className="space-y-2">
          {content.familyLines.map((line, i) => (
            <BilingualInput
              key={i}
              value={line}
              onChange={(v) => {
                const next = [...content.familyLines];
                next[i] = v;
                update({ familyLines: next });
              }}
              label="Family line"
            />
          ))}
          {content.familyLines.length < 6 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => update({ familyLines: [...content.familyLines, { en: "", ta: "" }] })}
                className="text-sm font-medium text-[var(--is-color-terracotta-600)] hover:underline"
              >
                + Add family line
              </button>
              {FAMILY_LINE_SUGGESTIONS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => update({ familyLines: [...content.familyLines, { en: s.en, ta: s.ta }] })}
                  className="rounded-full border border-[var(--is-color-ink-800)]/15 bg-[var(--is-color-paper-50)] px-2.5 py-0.5 text-xs text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-100)]"
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </Field>
      <Field label="Guest languages" fieldPath="languages" hint="Guests can switch between these on the invitation">
        <div className="flex gap-3">
          {(["en", "ta"] as const).map((l) => (
            <label key={l} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={content.languages.includes(l)}
                onChange={(e) => {
                  const set = new Set(content.languages);
                  if (e.target.checked) set.add(l);
                  else set.delete(l);
                  if (set.size > 0) update({ languages: [...set] });
                }}
              />
              {l === "en" ? "English" : "தமிழ்"}
            </label>
          ))}
        </div>
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={content.wishesEnabled}
          onChange={(e) => update({ wishesEnabled: e.target.checked })}
        />
        Allow guests to send wishes
      </label>
    </div>
  );
}
