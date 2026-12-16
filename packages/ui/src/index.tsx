"use client";

import * as React from "react";

/** Shared InviteStudio UI primitives. Styling via tokens CSS variables + Tailwind classes. */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
}

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-[8px] font-medium transition-colors " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--is-color-terracotta-500)] " +
  "disabled:opacity-50 disabled:cursor-not-allowed min-h-11 px-5 text-[0.95rem]";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--is-color-terracotta-600)] text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)]",
  secondary:
    "bg-transparent text-[var(--is-color-ink-900)] border border-[var(--is-color-ink-800)]/30 hover:bg-[var(--is-color-paper-200)]",
  ghost: "bg-transparent text-[var(--is-color-ink-700)] hover:bg-[var(--is-color-paper-200)]",
  danger: "bg-[var(--is-color-semantic-danger)] text-white hover:opacity-90",
};

export function Button({ variant = "primary", loading, className = "", children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      className={`${buttonBase} ${buttonVariants[variant]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span aria-hidden>…</span> : null}
      {children}
    </button>
  );
}

export interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string | null;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function Field({ label, htmlFor, error, hint, required, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-[var(--is-color-ink-800)]">
        {label}
        {required ? <span aria-hidden className="text-[var(--is-color-terracotta-600)]"> *</span> : null}
      </label>
      {children}
      {hint && !error ? <p className="text-xs text-[var(--is-color-ink-600)]">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs text-[var(--is-color-semantic-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-[var(--is-color-paper-0)] px-3 py-2.5 " +
  "text-[0.95rem] text-[var(--is-color-ink-900)] placeholder:text-[var(--is-color-ink-500)] " +
  "focus:outline-2 focus:outline-[var(--is-color-terracotta-500)] focus:outline-offset-1 min-h-11";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className = "", ...rest } = props;
  return <input className={`${inputClass} ${className}`} {...rest} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className = "", ...rest } = props;
  return <textarea className={`${inputClass} min-h-24 ${className}`} {...rest} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { className = "", children, ...rest } = props;
  return (
    <select className={`${inputClass} ${className}`} {...rest}>
      {children}
    </select>
  );
}

type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-[var(--is-color-paper-200)] text-[var(--is-color-ink-800)]",
  success: "bg-[#e3f2e9] text-[var(--is-color-semantic-success)]",
  warning: "bg-[#f7edd6] text-[var(--is-color-semantic-warning)]",
  danger: "bg-[#f7e2e0] text-[var(--is-color-semantic-danger)]",
  info: "bg-[#e2edf4] text-[var(--is-color-semantic-info)]",
};

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeTones[tone]}`}>
      {children}
    </span>
  );
}

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={`rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] shadow-[0_1px_2px_rgba(20,16,12,0.06)] ${className}`}
    >
      {children}
    </div>
  );
}
