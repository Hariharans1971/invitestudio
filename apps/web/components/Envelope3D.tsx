"use client";

import { useState } from "react";

/**
 * CSS-3D invitation envelope — the marketing hero.
 * Lightweight by design: no Three.js on any route (guest pages especially).
 * Reduced-motion users get the open state immediately, no animation.
 */
export function Envelope3D() {
  const [open, setOpen] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      aria-pressed={open}
      aria-label={open ? "Close the invitation envelope" : "Open the invitation envelope"}
      className={`envelope hero-stage group relative mx-auto block h-64 w-96 cursor-pointer sm:h-72 sm:w-[28rem] ${open ? "is-open" : ""}`}
    >
      {/* Card inside */}
      <div className="absolute inset-x-6 top-4 bottom-10 rounded-md border border-[var(--is-color-ink-800)]/15 bg-[var(--is-color-paper-0)] p-5 shadow-[0_10px_30px_rgba(20,16,12,0.12)] transition-transform duration-700"
        style={{ transform: open ? "translateY(-28%)" : "none" }}
      >
        <p className="font-display text-center text-[0.7rem] tracking-[0.25em] text-[var(--is-color-ink-600)] uppercase">
          You are invited
        </p>
        <p className="font-display mt-3 text-center text-2xl text-[var(--is-color-maroon-800)]">
          Karthik <span className="text-[var(--is-color-gold-500)]">&</span> Priya
        </p>
        <p className="font-tamil mt-1 text-center text-sm text-[var(--is-color-ink-700)]">
          கார்த்திக் &amp; பிரியா
        </p>
        <div className="mt-3 flex items-center justify-center gap-2 text-[0.65rem] text-[var(--is-color-ink-600)]">
          <span className="inline-block h-px w-8 bg-[var(--is-color-ink-800)]/25" />
          <span>10 January 2027</span>
          <span className="inline-block h-px w-8 bg-[var(--is-color-ink-800)]/25" />
        </div>
      </div>

      {/* Envelope body */}
      <div className="absolute inset-0 rounded-lg bg-[var(--is-color-maroon-800)] shadow-[0_18px_50px_rgba(20,16,12,0.28)]" />
      {/* Kolam dot texture on the envelope */}
      <div className="kolam-dots absolute inset-0 rounded-lg opacity-40" style={{ filter: "invert(1)" }} />
      {/* Bottom fold */}
      <div
        className="absolute inset-0 rounded-lg"
        style={{
          background:
            "linear-gradient(to bottom right, transparent 49.5%, rgba(253,251,246,0.09) 50%), linear-gradient(to bottom left, transparent 49.5%, rgba(253,251,246,0.09) 50%)",
        }}
      />
      {/* Flap */}
      <div
        className="envelope-flap absolute inset-x-0 top-0 h-1/2 rounded-t-lg"
        style={{
          background: "linear-gradient(to bottom, #7a222a, #5c1a20)",
          clipPath: "polygon(0 0, 100% 0, 50% 100%)",
          transformStyle: "preserve-3d",
          backfaceVisibility: "hidden",
        }}
      >
        <div className="absolute left-1/2 top-[62%] -translate-x-1/2 text-[0.6rem] tracking-[0.3em] text-[var(--is-color-gold-400)] uppercase">
          InviteStudio
        </div>
      </div>
      {/* Wax seal */}
      <div className="absolute left-1/2 top-1/2 z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--is-color-gold-500)] text-[var(--is-color-maroon-800)] shadow-md transition-opacity duration-500"
        style={{ opacity: open ? 0 : 1 }}
      >
        <span className="font-display text-lg">ॐ</span>
      </div>
    </button>
  );
}
