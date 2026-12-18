"use client";

import type { InvitationContent } from "@/lib/api";
import { BilingualInput, Field, inputCls } from "@/components/editor/EditorFields";

export function DetailsPanel({
  content,
  update,
}: {
  content: InvitationContent;
  update: (p: Partial<InvitationContent>) => void;
}) {
  const mode: "en" | "ta" | "both" =
    content.languages.length > 1
      ? "both"
      : content.languages.includes("ta")
        ? "ta"
        : "en";

  return (
    <div className="space-y-5 rounded-[14px] border border-[var(--is-color-paper-200)] bg-white p-6">
      <Field label="Invitation language" fieldPath="languages" hint="Keep one language for a clean card, or choose both">
        <div className="inline-flex rounded-[10px] border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-50)] p-1 text-xs font-semibold">
          {(
            [
              ["en", "English only"],
              ["ta", "Tamil only"],
              ["both", "Bilingual (EN + தமிழ்)"],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() =>
                update({
                  languages: id === "both" ? ["en", "ta"] : [id],
                })
              }
              className={`rounded-[8px] px-3 py-1.5 transition-colors ${
                mode === id
                  ? "bg-[var(--is-color-terracotta-600)] text-white"
                  : "text-[var(--is-color-ink-700)] hover:text-[var(--is-color-ink-950)]"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Invitation title" fieldPath="title" hint="Shown in browser tab and WhatsApp link preview">
        <input
          value={content.title}
          onChange={(e) => update({ title: e.target.value.slice(0, 100) })}
          placeholder="e.g., Maya & Liam Wedding"
          className={inputCls}
          maxLength={100}
        />
      </Field>

      <Field label="Names or event headline" fieldPath="names" hint="Appears prominently at the top of your card">
        <BilingualInput
          value={content.names}
          onChange={(v) => update({ names: v })}
          placeholder="e.g., Maya & Liam"
          label="Names"
          languages={content.languages}
        />
      </Field>

      <Field label="Welcome line" fieldPath="familyLines" hint="Optional short greeting or host line (up to 3)">
        <div className="space-y-2">
          {content.familyLines.map((line, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="flex-1">
                <BilingualInput
                  value={line}
                  onChange={(v) => {
                    const next = [...content.familyLines];
                    next[i] = v;
                    update({ familyLines: next });
                  }}
                  placeholder="e.g., Join us for an evening of dinner & celebration"
                  label="Family line"
                  languages={content.languages}
                />
              </div>
              <button
                type="button"
                onClick={() => update({ familyLines: content.familyLines.filter((_, j) => j !== i) })}
                className="text-xs font-semibold text-[var(--is-color-semantic-danger)] hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
          {content.familyLines.length < 3 && (
            <button
              type="button"
              onClick={() => update({ familyLines: [...content.familyLines, { en: "", ta: "" }] })}
              className="text-sm font-semibold text-[var(--is-color-terracotta-600)] hover:underline"
            >
              + Add welcome line
            </button>
          )}
        </div>
      </Field>

      <label className="flex items-center gap-2.5 text-sm font-medium text-[var(--is-color-ink-800)]">
        <input
          type="checkbox"
          checked={content.wishesEnabled}
          onChange={(e) => update({ wishesEnabled: e.target.checked })}
        />
        Allow guests to leave wishes on the invitation
      </label>
    </div>
  );
}
