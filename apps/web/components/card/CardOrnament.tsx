import type { CSSProperties } from "react";

export type CardLayout = "ceremonial" | "editorial" | "minimal" | "festive";

/**
 * Clean, minimal geometric SVG accents for invitation cards.
 */
export function CardCrest({
  layout,
  className = "",
}: {
  layout: string;
  category?: string;
  templateId?: string;
  className?: string;
}) {
  if (layout === "editorial") {
    return (
      <svg className={className} viewBox="0 0 96 24" fill="none" aria-hidden="true">
        <line x1="8" y1="12" x2="36" y2="12" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
        <rect x="43" y="7" width="10" height="10" transform="rotate(45 48 12)" stroke="currentColor" strokeWidth="1.3" />
        <line x1="60" y1="12" x2="88" y2="12" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
      </svg>
    );
  }

  if (layout === "minimal") {
    return (
      <svg className={className} viewBox="0 0 80 20" fill="none" aria-hidden="true">
        <line x1="10" y1="10" x2="33" y2="10" stroke="currentColor" strokeWidth="1.1" opacity="0.45" />
        <circle cx="40" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.2" />
        <line x1="47" y1="10" x2="70" y2="10" stroke="currentColor" strokeWidth="1.1" opacity="0.45" />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 80 24" fill="none" aria-hidden="true">
      <line x1="8" y1="12" x2="30" y2="12" stroke="currentColor" strokeWidth="1.1" opacity="0.5" />
      <circle cx="40" cy="12" r="5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="40" cy="12" r="1.8" fill="currentColor" />
      <line x1="50" y1="12" x2="72" y2="12" stroke="currentColor" strokeWidth="1.1" opacity="0.5" />
    </svg>
  );
}

/** Clean architectural corner brackets inside card frames. */
export function CardCorners({
  layout,
  color,
}: {
  layout: string;
  color: string;
}) {
  if (layout === "minimal") return null;

  const corners: Array<{ pos: string; rotate: string }> = [
    { pos: "top-3 left-3", rotate: "0deg" },
    { pos: "top-3 right-3", rotate: "90deg" },
    { pos: "bottom-3 right-3", rotate: "180deg" },
    { pos: "bottom-3 left-3", rotate: "270deg" },
  ];

  return (
    <>
      {corners.map((c) => (
        <svg
          key={c.pos}
          className={`pointer-events-none absolute h-5 w-5 opacity-60 ${c.pos}`}
          style={{ color, transform: `rotate(${c.rotate})` } as CSSProperties}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M2 16V2H16" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      ))}
    </>
  );
}

/** Subtle horizontal hairline divider. */
export function CardDivider({
  color,
  className = "",
}: {
  color: string;
  animate?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${className}`}
      style={{ color }}
      aria-hidden="true"
    >
      <span className="h-px w-14 opacity-40" style={{ background: color }} />
      <span className="h-1.5 w-1.5 rotate-45 border" style={{ borderColor: color }} />
      <span className="h-px w-14 opacity-40" style={{ background: color }} />
    </div>
  );
}

/** Clean circular emblem used on envelopes and confirmation cards. */
export function WaxSeal({
  label = "IS",
  bg = "#4f46e5",
  fg = "#ffffff",
  size = "md",
  className = "",
}: {
  label?: string;
  bg?: string;
  fg?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dims = size === "sm" ? "h-10 w-10 text-xs" : size === "lg" ? "h-16 w-16 text-lg" : "h-12 w-12 text-sm";
  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full font-display font-bold tracking-wider select-none ${dims} ${className}`}
      style={{
        background: bg,
        color: fg,
        boxShadow: "0 8px 20px rgba(15, 23, 42, 0.22)",
      }}
      aria-hidden="true"
    >
      <span
        className="pointer-events-none absolute inset-[4px] rounded-full border opacity-55"
        style={{ borderColor: fg }}
      />
      <span className="relative z-10">{label}</span>
    </span>
  );
}
