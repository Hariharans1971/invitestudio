"use client";
import { useState } from "react";
import { Kolam } from "./marketing/Kolam";

/** NFR-A11Y-002: semantic, touch/keyboard-accessible CSS envelope + greeting card fallback. */
export function Envelope3D({
  open: controlled,
  onToggle,
  envelopeColor = "#52161b",
  pocketColor = "#752028",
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
        <Kolam className="letter-kolam" aria-hidden="true" />
        <span className="eyebrow" aria-hidden="true">
          Together with our families
        </span>
        <span className="letter-names" aria-hidden="true">
          Karthik <i aria-hidden="true">&amp;</i> Priya
        </span>
        <span lang="ta" className="font-tamil text-xs text-[var(--is-color-ink-700)]" aria-hidden="true">
          கார்த்திக் &amp; பிரியா · அன்புடன் அழைக்கிறோம்
        </span>
        <span className="letter-unfold" aria-hidden="true">
          10 FEBRUARY 2027 · 06:30 AM
          <br />
          Sri Krishna Mandapam · Chennai
        </span>
      </span>
      <span className="paper-pocket" style={{ background: pocketColor }} aria-hidden="true" />
      <span className="paper-flap" style={{ background: envelopeColor }} aria-hidden="true" />
      <span className="paper-seal" aria-hidden="true">
        K · P
      </span>
    </button>
  );
}
