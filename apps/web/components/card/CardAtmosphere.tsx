"use client";

import { useRef, type ReactNode } from "react";

const PETAL_SPECS = [
  { left: "8%", delay: "0s", dur: "9s", size: 11, rot: "18deg" },
  { left: "22%", delay: "2.1s", dur: "11s", size: 8, rot: "-24deg" },
  { left: "38%", delay: "1.2s", dur: "10.5s", size: 10, rot: "42deg" },
  { left: "54%", delay: "3.4s", dur: "8.8s", size: 7, rot: "-15deg" },
  { left: "70%", delay: "0.7s", dur: "11.5s", size: 11, rot: "30deg" },
  { left: "86%", delay: "2.7s", dur: "9.4s", size: 9, rot: "-38deg" },
  { left: "93%", delay: "4.1s", dur: "10.2s", size: 7, rot: "12deg" },
];

/**
 * Ambient drifting jasmine/marigold petals & gold dust motes.
 * Pure CSS + inline SVG (`pointer-events-none`, `aria-hidden`), disabled under reduced motion.
 */
export function FloatingPetals({
  color = "#c99a3c",
  secondary = "#e0703f",
  density = "normal",
}: {
  color?: string;
  secondary?: string;
  density?: "subtle" | "normal";
}) {
  const items = density === "subtle" ? PETAL_SPECS.slice(0, 5) : PETAL_SPECS;
  return (
    <div
      className="is-petal-layer pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {items.map((p, idx) => (
        <span
          key={idx}
          className="is-petal absolute -top-6"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size * 1.35,
              animationDelay: p.delay,
              animationDuration: p.dur,
              color: idx % 2 === 0 ? color : secondary,
              ["--petal-rot" as string]: p.rot,
            } as React.CSSProperties
          }
        >
          <svg viewBox="0 0 12 16" fill="currentColor" className="h-full w-full opacity-55">
            <path d="M6 0C9.5 3.5 11.5 7.5 10 11.5C8.8 14.6 6 16 6 16C6 16 3.2 14.6 2 11.5C0.5 7.5 2.5 3.5 6 0Z" />
          </svg>
        </span>
      ))}
    </div>
  );
}

/**
 * Twin ceremonial doors that glide apart smoothly when an invitation card is revealed.
 * Purely decorative (`pointer-events-none`, `aria-hidden="true"`) so underlying buttons
 * and links remain immediately accessible.
 */
export function CeremonialGateOverlay({
  accent = "#c99a3c",
  panelBg = "#5c1a20",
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
          background: `linear-gradient(135deg, ${panelBg}, color-mix(in srgb, ${panelBg} 82%, black))`,
          borderColor: `${accent}66`,
        }}
      >
        <div
          className="absolute inset-y-4 right-2 w-px opacity-50"
          style={{ background: accent }}
        />
      </div>
      <div
        className="is-gate-door is-gate-right relative h-full w-1/2 border-l"
        style={{
          background: `linear-gradient(225deg, ${panelBg}, color-mix(in srgb, ${panelBg} 82%, black))`,
          borderColor: `${accent}66`,
        }}
      >
        <div
          className="absolute inset-y-4 left-2 w-px opacity-50"
          style={{ background: accent }}
        />
      </div>
    </div>
  );
}

/**
 * Lightweight 3D pointer-tilt + gold-foil sheen wrapper for greeting card specimens.
 * Uses CSS custom properties; no RAF loop when idle; disabled under reduced motion.
 */
export function TiltCard({
  children,
  className = "",
  intensity = 7,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * intensity;
    const ry = (px - 0.5) * intensity;
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--mx", "50%");
    el.style.setProperty("--my", "50%");
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`is-tilt-card relative ${className}`}
    >
      {children}
      <span className="is-tilt-sheen pointer-events-none absolute inset-0 rounded-[inherit]" aria-hidden="true" />
    </div>
  );
}
