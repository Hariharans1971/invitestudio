"use client";

import type { ReactNode } from "react";

export const inputCls =
  "w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5 text-[0.95rem] focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]";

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
      {/* Wrapping label = implicit association for every control inside (axe: form-fields-have-label) */}
      <label className="block">
        <span className="text-sm font-medium text-[var(--is-color-ink-800)]">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-[var(--is-color-ink-600)]">{hint}</span>}
        <span className="mt-1.5 block">{children}</span>
      </label>
    </div>
  );
}

export function BilingualInput({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: { en: string; ta: string };
  onChange: (v: { en: string; ta: string }) => void;
  placeholder?: string;
  label?: string;
}) {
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
