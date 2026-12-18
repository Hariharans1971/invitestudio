"use client";

import type { ReactNode } from "react";

export const inputCls =
  "w-full rounded-[8px] border border-[var(--is-color-paper-300)] bg-white px-3.5 py-2.5 text-[0.95rem] text-[var(--is-color-ink-950)] placeholder:text-[var(--is-color-ink-500)] focus:outline-2 focus:outline-[var(--is-color-terracotta-600)]";

export function Field({
  label,
  children,
  fieldPath,
  hint,
}: {
  label: string;
  children: ReactNode;
  fieldPath?: string;
  hint?: string;
}) {
  return (
    <div data-field={fieldPath}>
      <label className="block">
        <span className="text-sm font-semibold text-[var(--is-color-ink-900)]">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-[var(--is-color-ink-600)]">{hint}</span>}
        <span className="mt-1.5 block">{children}</span>
      </label>
    </div>
  );
}

/**
 * Renders a single clean input when using one language (default),
 * or side-by-side EN + Tamil inputs only when bilingual mode is active.
 */
export function BilingualInput({
  value,
  onChange,
  placeholder,
  label,
  languages = ["en"],
}: {
  value: { en: string; ta: string };
  onChange: (v: { en: string; ta: string }) => void;
  placeholder?: string;
  label?: string;
  languages?: Array<"en" | "ta">;
}) {
  const showEn = languages.includes("en") || !languages.includes("ta");
  const showTa = languages.includes("ta");

  if (showEn && !showTa) {
    return (
      <input
        value={value.en}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
        placeholder={placeholder ?? "Type here"}
        aria-label={label ? `${label} — English` : undefined}
        className={inputCls}
        lang="en"
      />
    );
  }

  if (showTa && !showEn) {
    return (
      <input
        value={value.ta}
        onChange={(e) => onChange({ ...value, ta: e.target.value })}
        placeholder="தமிழ்"
        aria-label={label ? `${label} — தமிழ்` : undefined}
        className={`${inputCls} font-tamil`}
        lang="ta"
      />
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <input
        value={value.en}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
        placeholder={`English${placeholder ? ` — ${placeholder}` : ""}`}
        aria-label={label ? `${label} — English` : undefined}
        className={inputCls}
        lang="en"
      />
      <input
        value={value.ta}
        onChange={(e) => onChange({ ...value, ta: e.target.value })}
        placeholder="தமிழ்"
        aria-label={label ? `${label} — தமிழ்` : undefined}
        className={`${inputCls} font-tamil`}
        lang="ta"
      />
    </div>
  );
}
