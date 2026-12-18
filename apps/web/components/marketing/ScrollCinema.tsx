"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";

interface StoryChapter {
  id: string;
  label: string;
  title: string;
  body: string;
  start: number;
  end: number;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: "doors",
    label: "Scroll reveal",
    title: "Studio doors part open smoothly as you scroll.",
    body: "No pop-ups blocking your screen. Visitors scroll naturally as the invitation suite unfolds from its protective sleeve.",
    start: 0,
    end: 0.25,
  },
  {
    id: "edit",
    label: "Edit & export",
    title: "Click directly on the card to edit — download PNG or PDF free.",
    body: "Customize names, dates, colors, and venues straight on the canvas with zero sample clutter to delete first.",
    start: 0.25,
    end: 0.52,
  },
  {
    id: "link",
    label: "Living link",
    title: "Publish one link that updates live without re-sending.",
    body: "If a hall time or address shifts after sharing on WhatsApp, edit once and every guest sees the latest details immediately.",
    start: 0.52,
    end: 0.78,
  },
  {
    id: "rsvp",
    label: "Family RSVP",
    title: "Guests RSVP in seconds with instant headcounts and QR pass.",
    body: "Collect per-event family counts, meal notes, and issue a scannable entry pass — no guest login required.",
    start: 0.78,
    end: 1.0,
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/**
 * Scroll-driven studio doors opening -> card reveal -> live link -> RSVP tally.
 */
function renderCinemaFrame(canvas: HTMLCanvasElement, pRaw: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const p = clamp01(pRaw);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (w === 0 || h === 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const unit = Math.min(w, h);

  // Clean Alabaster Botanical canvas backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#ffffff");
  bg.addColorStop(1, "#f2f6f0");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#c9c4b8";
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 12, 12, w - 24, h - 24, 16);
  ctx.stroke();

  // ---- ACT 2 & 3: Compact Invitation Card inside the stage ----
  const cardScale = lerp(0.92, 1.0, easeOutCubic(p / 0.35));
  const actCardAlpha = 1 - clamp01((p - 0.78) / 0.14);

  if (actCardAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = actCardAlpha;
    ctx.translate(cx, cy);
    ctx.scale(cardScale, cardScale);

    const cardW = Math.min(w * 0.56, 260);
    const cardH = cardW * 1.26;

    // Side export/feature pills peeking out in Act 2/3
    const spread = easeOutCubic((p - 0.38) / 0.25);
    if (spread > 0.01) {
      const sideCards = [
        { dx: -cardW * 0.52 * spread, rot: -0.1 * spread, bg: "#0c291e", title: "FREE EXPORT", sub: "PNG - JPG - PDF" },
        { dx: cardW * 0.52 * spread, rot: 0.1 * spread, bg: "#0f5132", title: "LIVING LINK", sub: "EDIT ANYTIME" },
      ];
      for (const sc of sideCards) {
        ctx.save();
        ctx.translate(sc.dx, 8);
        ctx.rotate(sc.rot);
        ctx.shadowColor = "rgba(17, 17, 17, 0.16)";
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = sc.bg;
        drawRoundedRect(ctx, -cardW * 0.42, -cardH * 0.42, cardW * 0.84, cardH * 0.84, 14);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "#e5c158";
        ctx.textAlign = "center";
        ctx.font = "600 11px Inter, system-ui, sans-serif";
        ctx.fillText(sc.title, 0, -14);
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 15px Plus Jakarta Sans, Inter, sans-serif";
        ctx.fillText(sc.sub, 0, 12);
        ctx.restore();
      }
    }

    // Center card
    ctx.shadowColor = "rgba(15, 23, 42, 0.18)";
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#ffffff";
    drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 16);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#0f5132";
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -cardW / 2 + 10, -cardH / 2 + 10, cardW - 20, cardH - 20, 10);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#0f5132";
    ctx.font = "700 11px Inter, system-ui, sans-serif";
    ctx.fillText("YOU ARE INVITED", 0, -cardH * 0.26);

    ctx.fillStyle = "#0f172a";
    ctx.font = `700 ${Math.round(cardW * 0.115)}px Plus Jakarta Sans, Inter, sans-serif`;
    ctx.fillText("Maya & Liam", 0, -cardH * 0.06);

    ctx.fillStyle = "#475569";
    ctx.font = "500 12px Inter, system-ui, sans-serif";
    ctx.fillText("Tap text to edit directly on card", 0, cardH * 0.05);

    ctx.strokeStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(-cardW * 0.28, cardH * 0.14);
    ctx.lineTo(cardW * 0.28, cardH * 0.14);
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "600 12px Inter, system-ui, sans-serif";
    ctx.fillText("14 NOV 2026 - 6:00 PM", 0, cardH * 0.24);
    ctx.fillStyle = "#64748b";
    ctx.font = "400 11px Inter, system-ui, sans-serif";
    ctx.fillText("Glasshouse Pavilion - City Center", 0, cardH * 0.34);

    ctx.restore();
  }

  // ---- ACT 1 (0.00 -> 0.28): Twin Studio Doors opening smoothly on scroll ----
  const doorOpen = easeOutCubic(p / 0.28);
  if (doorOpen < 0.99) {
    const halfW = w / 2;
    const slideOffset = doorOpen * (halfW + 18);

    // Left Door
    ctx.save();
    ctx.translate(-slideOffset, 0);
    ctx.fillStyle = "#0c291e";
    ctx.fillRect(0, 0, halfW, h);
    ctx.strokeStyle = "rgba(197, 155, 59, 0.5)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, halfW - 32, h - 40);
    ctx.fillStyle = "#e5c158";
    ctx.textAlign = "right";
    ctx.font = "700 18px Plus Jakarta Sans, Inter, sans-serif";
    ctx.fillText("INVITE", halfW - 22, cy - 6);
    ctx.fillStyle = "#d6d3cb";
    ctx.font = "500 12px Inter, sans-serif";
    ctx.fillText("SCROLL TO", halfW - 22, cy + 16);
    ctx.restore();

    // Right Door
    ctx.save();
    ctx.translate(slideOffset, 0);
    ctx.fillStyle = "#143d2d";
    ctx.fillRect(halfW, 0, halfW, h);
    ctx.strokeStyle = "rgba(197, 155, 59, 0.5)";
    ctx.lineWidth = 2;
    ctx.strokeRect(halfW + 12, 20, halfW - 32, h - 40);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.font = "700 18px Plus Jakarta Sans, Inter, sans-serif";
    ctx.fillText("STUDIO", halfW + 22, cy - 6);
    ctx.fillStyle = "#e5e4df";
    ctx.font = "500 12px Inter, sans-serif";
    ctx.fillText("STEP INSIDE", halfW + 22, cy + 16);
    ctx.restore();

    // Center seam highlight
    ctx.save();
    ctx.globalAlpha = 1 - doorOpen;
    ctx.fillStyle = "#c59b3b";
    ctx.fillRect(halfW - 2, 0, 4, h);
    ctx.restore();
  }

  // ---- ACT 4 (0.74 -> 1.00): Household RSVP cards + live headcount tally + QR pass ----
  const rsvpIn = easeOutCubic((p - 0.74) / 0.18);
  if (rsvpIn > 0.01) {
    ctx.save();
    ctx.globalAlpha = rsvpIn;

    const panelW = Math.min(w * 0.82, 360);
    const panelH = Math.min(h * 0.76, 300);
    const px = cx - panelW / 2;
    const py = cy - panelH / 2 + lerp(24, 0, rsvpIn);

    ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#ffffff";
    drawRoundedRect(ctx, px, py, panelW, panelH, 16);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, px, py, panelW, panelH, 16);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#0f5132";
    ctx.font = "700 11px Inter, system-ui, sans-serif";
    ctx.fillText("LIVE RSVP DASHBOARD", px + 20, py + 30);

    const families = [
      { name: "Patel Family - 4 guests", tag: "Dinner + Ceremony", pct: clamp01(rsvpIn * 1.3) },
      { name: "Nair Household - 3 guests", tag: "Vegetarian", pct: clamp01(rsvpIn * 1.15 - 0.1) },
      { name: "Thomas & Co - 5 guests", tag: "Shuttle requested", pct: clamp01(rsvpIn * 1.05 - 0.2) },
    ];
    families.forEach((fam, idx) => {
      const fy = py + 52 + idx * 54;
      const rowAlpha = clamp01(fam.pct * 2);
      ctx.save();
      ctx.globalAlpha = rsvpIn * rowAlpha;
      ctx.fillStyle = "#f8fafc";
      drawRoundedRect(ctx, px + 18, fy, panelW - 36, 44, 10);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 13px Inter, system-ui, sans-serif";
      ctx.fillText(fam.name, px + 30, fy + 19);
      ctx.fillStyle = "#475569";
      ctx.font = "400 11px Inter, system-ui, sans-serif";
      ctx.fillText(fam.tag, px + 30, fy + 35);
      ctx.fillStyle = "#059669";
      ctx.textAlign = "right";
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.fillText("Confirmed", px + panelW - 30, fy + 26);
      ctx.restore();
    });

    const totalCount = Math.round(lerp(0, 12, clamp01((rsvpIn - 0.2) / 0.7)));
    ctx.fillStyle = "#0f5132";
    drawRoundedRect(ctx, px + 18, py + panelH - 58, panelW - 94, 42, 10);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.font = "600 13px Inter, system-ui, sans-serif";
    ctx.fillText(`${totalCount} Guests Confirmed - QR Ready`, px + 32, py + panelH - 33);

    const qx = px + panelW - 64;
    const qy = py + panelH - 59;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, qx, qy, 44, 44, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0f172a";
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if ((r + c) % 2 === 0 || (r === 0 && c === 0) || (r === 3 && c === 3)) {
          ctx.fillRect(qx + 8 + c * 7, qy + 8 + r * 7, 5, 5);
        }
      }
    }

    ctx.restore();
  }

  ctx.restore();
}

export function ScrollCinema() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeIndex = Math.min(
    CHAPTERS.length - 1,
    Math.max(
      0,
      CHAPTERS.findIndex((c, i) => progress < c.end || i === CHAPTERS.length - 1),
    ),
  );
  const active = CHAPTERS[activeIndex] ?? CHAPTERS[0]!;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const canvas = canvasRef.current;
    const track = trackRef.current;
    if (!canvas || !track) return;

    const drawCurrent = () => {
      renderCinemaFrame(canvas, mq.matches ? 0.42 : progressRef.current);
    };
    drawCurrent();

    const ro = new ResizeObserver(drawCurrent);
    ro.observe(canvas);

    if (mq.matches) {
      return () => ro.disconnect();
    }

    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.35,
      onUpdate: (self) => {
        progressRef.current = self.progress;
        setProgress(self.progress);
        renderCinemaFrame(canvas, self.progress);
      },
    });

    return () => {
      trigger.kill();
      ro.disconnect();
    };
  }, []);

  function jumpToChapter(idx: number) {
    const track = trackRef.current;
    if (!track) return;
    const chap = CHAPTERS[idx];
    if (!chap) return;
    if (reducedMotion) {
      progressRef.current = (chap.start + chap.end) / 2;
      setProgress(progressRef.current);
      if (canvasRef.current) renderCinemaFrame(canvasRef.current, progressRef.current);
      return;
    }
    const targetProgress = chap.start + (chap.end - chap.start) * 0.45;
    const rect = track.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: docTop + scrollable * targetProgress, behavior: "smooth" });
  }

  return (
    <section
      className="rule bg-[var(--is-color-paper-50)]"
      aria-label="Scroll doors — How InviteStudio works"
    >
      <div
        ref={trackRef}
        className={reducedMotion ? "py-10" : "relative md:h-[210vh]"}
      >
        <div
          className={
            reducedMotion
              ? "mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8"
              : "mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8 md:sticky md:top-0 md:flex md:min-h-[86vh] md:flex-col md:justify-center md:py-6"
          }
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Scroll to open</p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[var(--is-color-ink-950)] sm:text-4xl">
                Scroll down to open the studio doors.
              </h2>
            </div>
            <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--is-color-ink-800)]">
              <span className="font-mono">{Math.round(progress * 100)}%</span>
              <div className="h-2 w-28 overflow-hidden rounded-full bg-[var(--is-color-paper-200)]">
                <div
                  className="h-full bg-[var(--is-color-terracotta-600)] transition-[width] duration-75"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-[var(--is-color-paper-200)] shadow-lg">
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="block h-full w-full"
              />
            </div>

            <div className="space-y-4">
              <div className="rounded-[16px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-6 shadow-sm">
                <p className="eyebrow">{active.label}</p>
                <h3 className="font-display mt-2 text-2xl font-bold leading-snug text-[var(--is-color-ink-950)]">
                  {active.title}
                </h3>
                <p className="mt-2.5 text-base leading-relaxed text-[var(--is-color-ink-700)]">
                  {active.body}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="tablist" aria-label="Story chapters">
                {CHAPTERS.map((chap, idx) => {
                  const current = idx === activeIndex;
                  return (
                    <button
                      key={chap.id}
                      type="button"
                      role="tab"
                      aria-selected={current}
                      onClick={() => jumpToChapter(idx)}
                      className={`rounded-[10px] border px-3 py-2.5 text-left text-sm font-semibold ${
                        current
                          ? "border-[var(--is-color-terracotta-600)] bg-[var(--is-color-terracotta-600)] text-white"
                          : "border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] text-[var(--is-color-ink-900)] hover:border-[var(--is-color-terracotta-600)]"
                      }`}
                    >
                      <span className="block truncate">{chap.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link href="/studio" className="atelier-button">
                  Open free studio →
                </Link>
                <Link href="/showcase" className="atelier-link">
                  Browse templates
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
