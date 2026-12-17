"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";

interface StoryChapter {
  id: string;
  num: string;
  tamil: string;
  title: string;
  body: string;
  start: number;
  end: number;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: "kolam",
    num: "01 / Dawn Kolam",
    tamil: "வாசல் கோலம் · நல்வரவு",
    title: "Every celebration begins with a threshold drawn by hand.",
    body: "Just as rice-flour kolam welcomes abundance at dawn, InviteStudio starts with balanced geometry and unhurried craft.",
    start: 0,
    end: 0.25,
  },
  {
    id: "seal",
    num: "02 / Sealed Folio",
    tamil: "அழைப்பிதழ் · தமிழ் & English",
    title: "Your words glide into handmade paper, sealed in maroon silk.",
    body: "Tamil and English are typeset together — never bolted on — then folded under an embossed brass wax seal.",
    start: 0.25,
    end: 0.52,
  },
  {
    id: "suite",
    num: "03 / One Living Link",
    tamil: "ஒரு இணைப்பு · எல்லா நிகழ்வுகளும்",
    title: "One link unfolds into four cards, calendar saves, and map pins.",
    body: "Share once on WhatsApp. Main card, family blessings, multi-ceremony timings, and temple directions travel together.",
    start: 0.52,
    end: 0.78,
  },
  {
    id: "rsvp",
    num: "04 / Family RSVP",
    tamil: "குடும்ப வருகை · எளிய பதில்",
    title: "Households RSVP in seconds — with a QR pass ready at the gate.",
    body: "Per-ceremony family headcounts, catering preferences, and instant host tallies with zero guest logins.",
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

function easeInOut(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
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
 * Renders the procedural 4-act video-like celebration story onto a retina canvas
 * driven strictly by normalized scroll progress `p` (0..1).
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

  // Subtle warm parchment stage background
  const bg = ctx.createRadialGradient(cx, cy, unit * 0.05, cx, cy, unit * 0.72);
  bg.addColorStop(0, "#fdfbf6");
  bg.addColorStop(1, "#f2eadb");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Hairline stage frame
  ctx.strokeStyle = "rgba(201, 154, 60, 0.35)";
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 14, 14, w - 28, h - 28, 18);
  ctx.stroke();

  // ---- ACT 1 (0.00 -> 0.32): Kolam dots + rotating lotus geometry ----
  const kolamIn = easeOutCubic(p / 0.18);
  const kolamFade = 1 - clamp01((p - 0.28) / 0.14) * 0.72;
  const kolamScale = lerp(0.82, 1.04, clamp01(p / 0.25));

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(kolamScale, kolamScale);
  ctx.rotate(p * Math.PI * 0.45);
  ctx.globalAlpha = Math.max(0.18, kolamFade);

  // Pulli (kolam dot grid)
  const spacing = unit * 0.085;
  for (let gx = -2; gx <= 2; gx++) {
    for (let gy = -2; gy <= 2; gy++) {
      const dist = Math.hypot(gx, gy);
      const dotVis = clamp01(kolamIn * 2.2 - dist * 0.25);
      if (dotVis <= 0) continue;
      ctx.beginPath();
      ctx.arc(gx * spacing, gy * spacing, 2.5 * dotVis, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(92, 26, 32, 0.55)";
      ctx.fill();
    }
  }

  // Weaving kolam loops (progressive arc draw)
  const ringSweep = Math.PI * 2 * easeInOut(p / 0.22);
  ctx.strokeStyle = "#c99a3c";
  ctx.lineWidth = 1.8;
  for (let k = 0; k < 4; k++) {
    ctx.save();
    ctx.rotate((k * Math.PI) / 4);
    ctx.beginPath();
    ctx.arc(0, 0, unit * 0.24, -Math.PI / 2, -Math.PI / 2 + ringSweep);
    ctx.stroke();

    const petalR = unit * 0.135;
    if (ringSweep > 0.2) {
      ctx.beginPath();
      ctx.ellipse(0, -petalR, petalR * 0.42, petalR * 0.85, 0, 0, ringSweep);
      ctx.strokeStyle = "rgba(180, 69, 31, 0.45)";
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  // ---- ACT 2 (0.20 -> 0.56): Invitation card & maroon silk envelope + wax seal ----
  const cardRise = easeOutCubic((p - 0.18) / 0.16);
  const sealStamp = easeOutCubic((p - 0.36) / 0.12);
  const suiteSpread = easeInOut((p - 0.50) / 0.22);
  const act23Alpha = clamp01((p - 0.16) / 0.08) * (1 - clamp01((p - 0.80) / 0.12));

  if (act23Alpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = act23Alpha;

    const cardW = Math.min(w * 0.56, 250);
    const cardH = cardW * 1.24;

    // Act 3 fanned multi-cards behind primary folio
    if (suiteSpread > 0.01) {
      const inserts = [
        { dx: -cardW * 0.48 * suiteSpread, rot: -0.14 * suiteSpread, bg: "#5c1a20", fg: "#fdfbf6", title: "02 · BLESSINGS", sub: "குடும்ப வாழ்த்து" },
        { dx: cardW * 0.48 * suiteSpread, rot: 0.14 * suiteSpread, bg: "#13312a", fg: "#fdfbf6", title: "03 · MUHURTHAM", sub: "10 FEB · 06:30 AM" },
      ];
      for (const ins of inserts) {
        ctx.save();
        ctx.translate(cx + ins.dx, cy + unit * 0.03);
        ctx.rotate(ins.rot);
        ctx.shadowColor = "rgba(20, 16, 12, 0.18)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = ins.bg;
        drawRoundedRect(ctx, -cardW * 0.44, -cardH * 0.45, cardW * 0.88, cardH * 0.9, 12);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(201, 154, 60, 0.55)";
        ctx.lineWidth = 1.2;
        drawRoundedRect(ctx, -cardW * 0.44 + 8, -cardH * 0.45 + 8, cardW * 0.88 - 16, cardH * 0.9 - 16, 8);
        ctx.stroke();

        ctx.fillStyle = "#ddb55f";
        ctx.textAlign = "center";
        ctx.font = "600 10px Inter, system-ui, sans-serif";
        ctx.fillText(ins.title, 0, -cardH * 0.16);
        ctx.fillStyle = ins.fg;
        ctx.font = "500 13px Fraunces, Georgia, serif";
        ctx.fillText(ins.sub, 0, 6);
        ctx.restore();
      }
    }

    // Center Main Card rising from envelope
    const slideY = lerp(unit * 0.16, -unit * 0.04, cardRise);
    ctx.save();
    ctx.translate(cx, cy + slideY);
    ctx.shadowColor = "rgba(20, 16, 12, 0.2)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#fdfbf6";
    drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 14);
    ctx.fill();
    ctx.shadowColor = "transparent";

    // Inner filigree border
    ctx.strokeStyle = "#c99a3c";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, -cardW / 2 + 10, -cardH / 2 + 10, cardW - 20, cardH - 20, 9);
    ctx.stroke();

    // Card Typography
    ctx.textAlign = "center";
    ctx.fillStyle = "#b4451f";
    ctx.font = "600 9px Inter, system-ui, sans-serif";
    ctx.fillText("YOU ARE INVITED", 0, -cardH * 0.27);

    ctx.fillStyle = "#5c1a20";
    ctx.font = `${Math.round(cardW * 0.105)}px Fraunces, Georgia, serif`;
    ctx.fillText("Karthik & Priya", 0, -cardH * 0.09);

    ctx.fillStyle = "#4a3f2f";
    ctx.font = "500 12px Noto Sans Tamil, sans-serif";
    ctx.fillText("கார்த்திக் & பிரியா", 0, cardH * 0.02);

    ctx.strokeStyle = "rgba(201, 154, 60, 0.65)";
    ctx.beginPath();
    ctx.moveTo(-cardW * 0.24, cardH * 0.1);
    ctx.lineTo(cardW * 0.24, cardH * 0.1);
    ctx.stroke();

    ctx.fillStyle = "#1f1a14";
    ctx.font = "600 10px Inter, system-ui, sans-serif";
    ctx.fillText("10 FEB 2027 · 06:30 AM", 0, cardH * 0.2);
    ctx.fillStyle = "#6b5d47";
    ctx.font = "400 10px Inter, system-ui, sans-serif";
    ctx.fillText("Sri Krishna Mandapam · Chennai", 0, cardH * 0.29);

    // Maroon silk pocket lower fold during Act 2
    const pocketDrop = clamp01((p - 0.46) / 0.14);
    if (pocketDrop < 1) {
      ctx.save();
      ctx.globalAlpha = act23Alpha * (1 - pocketDrop);
      const envY = cardH * 0.18 + pocketDrop * 40;
      ctx.fillStyle = "#5c1a20";
      ctx.beginPath();
      ctx.moveTo(-cardW * 0.54, envY - 22);
      ctx.lineTo(0, envY + 26);
      ctx.lineTo(cardW * 0.54, envY - 22);
      ctx.lineTo(cardW * 0.54, cardH * 0.54);
      ctx.lineTo(-cardW * 0.54, cardH * 0.54);
      ctx.closePath();
      ctx.fill();

      // Gold wax seal stamp
      if (sealStamp > 0.01) {
        const sScale = lerp(1.5, 1.0, sealStamp);
        ctx.save();
        ctx.translate(0, envY + 8);
        ctx.scale(sScale, sScale);
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fillStyle = "#c99a3c";
        ctx.fill();
        ctx.strokeStyle = "#5c1a20";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#2e0a0e";
        ctx.font = "600 10px Fraunces, Georgia, serif";
        ctx.fillText("K·P", 0, 4);
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  // ---- ACT 3 Signal Arcs (0.52 -> 0.78) ----
  const pulse = clamp01((p - 0.52) / 0.24);
  if (pulse > 0.01 && p < 0.85) {
    const fade = 1 - clamp01((p - 0.72) / 0.12);
    ctx.save();
    ctx.globalAlpha = 0.55 * fade;
    for (let r = 0; r < 3; r++) {
      const rr = ((pulse + r * 0.28) % 1) * unit * 0.44;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.strokeStyle = "#b4451f";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- ACT 4 (0.74 -> 1.00): Household RSVP cards + live headcount tally + QR pass ----
  const rsvpIn = easeOutCubic((p - 0.74) / 0.18);
  if (rsvpIn > 0.01) {
    ctx.save();
    ctx.globalAlpha = rsvpIn;

    const panelW = Math.min(w * 0.78, 340);
    const panelH = Math.min(h * 0.72, 290);
    const px = cx - panelW / 2;
    const py = cy - panelH / 2 + lerp(28, 0, rsvpIn);

    ctx.shadowColor = "rgba(20, 16, 12, 0.16)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#ffffff";
    drawRoundedRect(ctx, px, py, panelW, panelH, 16);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(201, 154, 60, 0.55)";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, px, py, panelW, panelH, 16);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#b4451f";
    ctx.font = "600 10px Inter, system-ui, sans-serif";
    ctx.fillText("LIVE FAMILY RSVP TALLY", px + 22, py + 30);

    const families = [
      { name: "Sundar Family · 4 guests", tag: "Muhurtham + Dinner", pct: clamp01(rsvpIn * 1.3) },
      { name: "Meenakshi Household · 3 guests", tag: "Pure Vegetarian", pct: clamp01(rsvpIn * 1.15 - 0.1) },
      { name: "Raghavan & Co · 6 guests", tag: "Shuttle + Stay", pct: clamp01(rsvpIn * 1.05 - 0.2) },
    ];
    families.forEach((fam, idx) => {
      const fy = py + 54 + idx * 54;
      const rowAlpha = clamp01(fam.pct * 2);
      ctx.save();
      ctx.globalAlpha = rsvpIn * rowAlpha;
      ctx.fillStyle = "#faf7f0";
      drawRoundedRect(ctx, px + 20, fy, panelW - 40, 44, 10);
      ctx.fill();
      ctx.fillStyle = "#1f1a14";
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.fillText(fam.name, px + 34, fy + 19);
      ctx.fillStyle = "#6b5d47";
      ctx.font = "400 10.5px Inter, system-ui, sans-serif";
      ctx.fillText(fam.tag, px + 34, fy + 34);
      ctx.fillStyle = "#2f5d3a";
      ctx.textAlign = "right";
      ctx.font = "600 11px Inter, system-ui, sans-serif";
      ctx.fillText("✓ Confirmed", px + panelW - 32, fy + 26);
      ctx.restore();
    });

    // Animated total tally badge + mini QR stamp
    const totalCount = Math.round(lerp(0, 13, clamp01((rsvpIn - 0.2) / 0.7)));
    ctx.fillStyle = "#5c1a20";
    drawRoundedRect(ctx, px + 20, py + panelH - 58, panelW - 96, 40, 10);
    ctx.fill();
    ctx.fillStyle = "#fdfbf6";
    ctx.textAlign = "left";
    ctx.font = "600 12px Inter, system-ui, sans-serif";
    ctx.fillText(`${totalCount} Guests Confirmed · Entry QR Ready`, px + 34, py + panelH - 34);

    // Stylized QR matrix box
    const qx = px + panelW - 64;
    const qy = py + panelH - 60;
    ctx.fillStyle = "#fdfbf6";
    ctx.strokeStyle = "#1f1a14";
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, qx, qy, 44, 44, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1f1a14";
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
      renderCinemaFrame(canvas, mq.matches ? 0.38 : progressRef.current);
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
      aria-label="Scroll story — How an InviteStudio invitation travels"
    >
      <div
        ref={trackRef}
        className={reducedMotion ? "py-14" : "relative md:h-[260vh]"}
      >
        <div
          className={
            reducedMotion
              ? "mx-auto max-w-6xl px-5"
              : "mx-auto max-w-6xl px-5 py-14 md:sticky md:top-0 md:flex md:min-h-[92vh] md:flex-col md:justify-center md:py-8"
          }
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Interactive film · Scroll to unfold</p>
              <h2 className="font-display mt-1 text-2xl tracking-tight sm:text-3xl">
                Watch one invitation come alive.
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-[var(--is-color-ink-800)]">
              <span className="font-mono">{Math.round(progress * 100)}%</span>
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--is-color-ink-800)]/12">
                <div
                  className="h-full bg-[var(--is-color-maroon-800)] transition-[width] duration-75"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr]">
            {/* Scrubbed Retina Canvas Stage */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] shadow-[0_18px_46px_rgba(20,16,12,0.08)]">
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="block h-full w-full"
              />
            </div>

            {/* Active Story Beat + Interactive Timeline Scrubber */}
            <div className="space-y-5">
              <div className="rounded-[16px] border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] p-6 shadow-[0_6px_22px_rgba(20,16,12,0.04)]">
                <p className="eyebrow">{active.num}</p>
                <p lang="ta" className="font-tamil mt-1 text-xs font-medium text-[var(--is-color-maroon-800)]">
                  {active.tamil}
                </p>
                <h3 className="font-display mt-2 text-2xl leading-snug text-[var(--is-color-ink-950)]">
                  {active.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
                  {active.body}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="Story chapters">
                {CHAPTERS.map((chap, idx) => {
                  const current = idx === activeIndex;
                  return (
                    <button
                      key={chap.id}
                      type="button"
                      role="tab"
                      aria-selected={current}
                      onClick={() => jumpToChapter(idx)}
                      className={`rounded-[10px] border px-3 py-2 text-left text-xs ${
                        current
                          ? "border-[var(--is-color-maroon-800)] bg-[var(--is-color-maroon-800)] font-medium text-[var(--is-color-paper-50)]"
                          : "border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] text-[var(--is-color-ink-900)] hover:border-[var(--is-color-maroon-800)]/45"
                      }`}
                    >
                      <span
                        className={`block text-[10px] ${
                          current ? "text-[#f8f3e9]" : "text-[var(--is-color-ink-700)]"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="mt-0.5 block truncate">{chap.id === "kolam" ? "Kolam" : chap.id === "seal" ? "Sealed" : chap.id === "suite" ? "Suite" : "RSVP"}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link href="/showcase" className="atelier-link">
                  Try an interactive invitation ↗
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
