"use client";

import { useRef, type ReactNode } from "react";

/** Disabled ambient petal particles per clean modern direction. */
export function FloatingPetals(_props: {
  color?: string;
  secondary?: string;
  density?: "subtle" | "normal";
}) {
  return null;
}

/**
 * Twin panels that part smoothly when an invitation card opens.
 */
export function CeremonialGateOverlay({
  accent = "#4f46e5",
  panelBg = "#1e1b4b",
}: {
  accent?: string;
  panelBg?: string;
}) {
  return (
    <div
      className="is-gate-overlay pointer-events-none absolute inset-0 z-30 flex overflow-hidden rounded-[inherit]"
      aria-hidden="true"
    >
      <div
        className="is-gate-door is-gate-left relative h-full w-1/2 border-r"
        style={{
          background: panelBg,
          borderColor: `${accent}66`,
        }}
      />
      <div
        className="is-gate-door is-gate-right relative h-full w-1/2 border-l"
        style={{
          background: panelBg,
          borderColor: `${accent}66`,
        }}
      />
    </div>
  );
}

/**
 * Subtle pointer-tilt wrapper for template cards.
 */
export function TiltCard({
  children,
  className = "",
  intensity = 5,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || intensity === 0) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * intensity;
    const ry = (px - 0.5) * intensity;
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`is-tilt-card relative ${className}`}
    >
      {children}
    </div>
  );
}
