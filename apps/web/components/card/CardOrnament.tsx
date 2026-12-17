import type { CSSProperties } from "react";

export type CardLayout = "ceremonial" | "editorial" | "minimal" | "festive";

/**
 * Crisp inline-SVG ornaments for greeting cards and sealed envelopes.
 * Zero network cost; inherits palette colour via `currentColor`.
 */
export function CardCrest({
  layout,
  category,
  templateId,
  className = "",
}: {
  layout: string;
  category?: string;
  templateId?: string;
  className?: string;
}) {
  if (templateId === "wedding-03") {
    // Gopuram / temple arch crest
    return (
      <svg className={className} viewBox="0 0 80 48" fill="none" aria-hidden="true">
        <path d="M40 4L44 12H36L40 4Z" stroke="currentColor" strokeWidth="1.2" />
        <path d="M26 22C26 15 33 12 40 12C47 12 54 15 54 22" stroke="currentColor" strokeWidth="1.2" />
        <path d="M14 36C14 25 26 20 40 20C54 20 66 25 66 36" stroke="currentColor" strokeWidth="1.2" />
        <line x1="8" y1="40" x2="72" y2="40" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <circle cx="40" cy="29" r="2.2" fill="currentColor" />
      </svg>
    );
  }

  if (templateId === "housewarming-02" || templateId === "housewarming-04") {
    // Toranam / garland & threshold crest
    return (
      <svg className={className} viewBox="0 0 96 42" fill="none" aria-hidden="true">
        <path d="M8 10C24 24 40 24 48 12C56 24 72 24 88 10" stroke="currentColor" strokeWidth="1.3" />
        <path d="M20 17L17 28L23 26L20 17ZM48 13L45 27L51 27L48 13ZM76 17L73 26L79 28L76 17Z" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="34" cy="21" r="1.8" fill="currentColor" />
        <circle cx="62" cy="21" r="1.8" fill="currentColor" />
      </svg>
    );
  }

  if (layout === "editorial") {
    return (
      <svg className={className} viewBox="0 0 96 28" fill="none" aria-hidden="true">
        <line x1="4" y1="14" x2="36" y2="14" stroke="currentColor" strokeWidth="1" opacity="0.55" />
        <path d="M48 4L56 14L48 24L40 14L48 4Z" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="48" cy="14" r="2" fill="currentColor" />
        <line x1="60" y1="14" x2="92" y2="14" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      </svg>
    );
  }

  if (layout === "minimal") {
    if (category === "housewarming") {
      return (
        <svg className={className} viewBox="0 0 64 40" fill="none" aria-hidden="true">
          <path d="M12 34V18L32 6L52 18V34" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M26 34V23C26 20.5 28.5 18.5 32 18.5C35.5 18.5 38 20.5 38 23V34" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    }
    return (
      <svg className={className} viewBox="0 0 80 24" fill="none" aria-hidden="true">
        <line x1="8" y1="12" x2="32" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.5" />
        <circle cx="40" cy="12" r="4" stroke="currentColor" strokeWidth="1.2" />
        <line x1="48" y1="12" x2="72" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      </svg>
    );
  }

  if (layout === "festive") {
    // Radiating celebration / lamp motif
    return (
      <svg className={className} viewBox="0 0 64 48" fill="none" aria-hidden="true">
        <path d="M32 6C34 11 36 14 32 18C28 14 30 11 32 6Z" fill="currentColor" opacity="0.9" />
        <path d="M18 24H46C44 33 38 38 32 38C26 38 20 33 18 24Z" stroke="currentColor" strokeWidth="1.3" />
        <line x1="22" y1="42" x2="42" y2="42" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="14" cy="16" r="1.5" fill="currentColor" opacity="0.65" />
        <circle cx="50" cy="16" r="1.5" fill="currentColor" opacity="0.65" />
        <circle cx="32" cy="2" r="1.3" fill="currentColor" opacity="0.65" />
      </svg>
    );
  }

  // Default: Ceremonial Kolam rosette
  return (
    <svg className={className} viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.1">
        <path d="M36 6C49 6 66 23 66 36S49 66 36 66 6 49 6 36 23 6 36 6Z" opacity="0.65" />
        <path d="M36 12C54 12 54 60 36 60S18 12 36 12ZM12 36C12 18 60 18 60 36S12 54 12 36Z" />
        <path d="M19 19C32 6 66 40 53 53S6 32 19 19ZM53 19C66 32 32 66 19 53S40 6 53 19Z" opacity="0.7" />
      </g>
      <circle cx="36" cy="36" r="2.2" fill="currentColor" />
    </svg>
  );
}

/** Corner filigree brackets placed inside card frames. */
export function CardCorners({
  layout,
  color,
}: {
  layout: string;
  color: string;
}) {
  if (layout === "minimal") return null;

  const corners: Array<{ pos: string; rotate: string }> = [
    { pos: "top-2.5 left-2.5", rotate: "0deg" },
    { pos: "top-2.5 right-2.5", rotate: "90deg" },
    { pos: "bottom-2.5 right-2.5", rotate: "180deg" },
    { pos: "bottom-2.5 left-2.5", rotate: "270deg" },
  ];

  return (
    <>
      {corners.map((c) => (
        <svg
          key={c.pos}
          className={`pointer-events-none absolute h-6 w-6 opacity-70 ${c.pos}`}
          style={{ color, transform: `rotate(${c.rotate})` } as CSSProperties}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          {layout === "editorial" ? (
            <path d="M2 18V2H18" stroke="currentColor" strokeWidth="1.2" />
          ) : layout === "festive" ? (
            <>
              <path d="M2 16C2 8 8 2 16 2" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="5" cy="5" r="1.5" fill="currentColor" />
            </>
          ) : (
            <>
              <path d="M2 20V6C2 3.8 3.8 2 6 2H20" stroke="currentColor" strokeWidth="1.2" />
              <path d="M6 14V6H14" stroke="currentColor" strokeWidth="0.9" opacity="0.6" />
              <circle cx="6" cy="6" r="1.4" fill="currentColor" />
            </>
          )}
        </svg>
      ))}
    </>
  );
}

/** Subtle horizontal divider with central diamond/kolam dot. */
export function CardDivider({
  color,
  animate = false,
  className = "",
}: {
  color: string;
  animate?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${animate ? "is-divider-draw" : ""} ${className}`}
      style={{ color }}
      aria-hidden="true"
    >
      <span className="h-px w-12 opacity-45" style={{ background: color }} />
      <svg className="h-3 w-3 opacity-80" viewBox="0 0 12 12" fill="none">
        <path d="M6 1L11 6L6 11L1 6L6 1Z" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="6" cy="6" r="1.3" fill="currentColor" />
      </svg>
      <span className="h-px w-12 opacity-45" style={{ background: color }} />
    </div>
  );
}

/** Embossed wax seal emblem used on envelopes and confirmation cards. */
export function WaxSeal({
  label = "✦",
  bg = "#c99a3c",
  fg = "#5c1a20",
  size = "md",
  className = "",
}: {
  label?: string;
  bg?: string;
  fg?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dims = size === "sm" ? "h-10 w-10 text-xs" : size === "lg" ? "h-16 w-16 text-lg" : "h-13 w-13 text-sm";
  return (
    <span
      className={`is-wax-seal relative inline-flex items-center justify-center rounded-full font-display font-medium tracking-wider select-none ${dims} ${className}`}
      style={{
        background: `radial-gradient(circle at 32% 30%, color-mix(in srgb, ${bg} 82%, white), ${bg} 62%, color-mix(in srgb, ${bg} 78%, black))`,
        color: fg,
        boxShadow:
          "0 6px 18px rgba(20,16,12,0.28), inset 0 1px 2px rgba(255,255,255,0.4), inset 0 -2px 4px rgba(0,0,0,0.25)",
      }}
      aria-hidden="true"
    >
      <span
        className="pointer-events-none absolute inset-[4px] rounded-full border opacity-65"
        style={{ borderColor: fg }}
      />
      <span className="relative z-10">{label}</span>
    </span>
  );
}
