"use client";
import { useState } from "react";

/** NFR-A11Y-002: semantic, touch/keyboard-accessible CSS envelope + greeting card fallback. */
export function Envelope3D({
  open: controlled,
  onToggle,
  envelopeColor = "#0f3d2e",
  pocketColor = "#14532d",
}: {
  open?: boolean;
  onToggle?: () => void;
  envelopeColor?: string;
  pocketColor?: string;
} = {}) {
  const [local, setLocal] = useState(false);
  const open = controlled ?? local;
  return (
    <button
      type="button"
      aria-pressed={open}
      onClick={onToggle ?? (() => setLocal((v) => !v))}
      className={`paper-envelope envelope ${open ? "is-open" : ""}`}
      style={{ background: envelopeColor }}
    >
      <span className="sr-only">
        {open ? "Close invitation envelope" : "Open invitation envelope"}
      </span>
      <span className="paper-letter" aria-hidden="true">
        <span className="eyebrow" aria-hidden="true">
          Sample Celebration
        </span>
        <span className="letter-names" aria-hidden="true">
          Maya &amp; Liam
        </span>
        <span className="letter-unfold" aria-hidden="true">
          SAT, 14 NOV 2026 - 6:00 PM
          <br />
          Glasshouse Pavilion - City Center
        </span>
      </span>
      <span className="paper-pocket" style={{ background: pocketColor }} aria-hidden="true" />
      <span className="paper-flap" style={{ background: envelopeColor }} aria-hidden="true" />
      <span className="paper-seal" aria-hidden="true">
        M - L
      </span>
    </button>
  );
}
