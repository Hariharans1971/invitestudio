"use client";

import { useEffect, useState } from "react";

/**
 * Live 4-unit ceremonial countdown (Days · Hours · Minutes · Seconds).
 * Pure client timer; hydration-safe (`mounted` guard); tabular numerals.
 */
export function LiveCountdown({
  targetIso,
  accent = "#c99a3c",
  fg = "#1f1a14",
  language = "en",
  compact = false,
}: {
  targetIso: string;
  accent?: string;
  fg?: string;
  language?: "en" | "ta";
  compact?: boolean;
}) {
  const [parts, setParts] = useState<{
    days: number;
    hours: number;
    mins: number;
    secs: number;
    past: boolean;
  } | null>(null);

  useEffect(() => {
    const target = new Date(targetIso).getTime();
    if (Number.isNaN(target)) return;

    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setParts({ days: 0, hours: 0, mins: 0, secs: 0, past: true });
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      setParts({ days, hours, mins, secs, past: false });
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  if (!parts) return null;

  if (parts.past) {
    return (
      <div className="mt-4 flex justify-center">
        <p
          className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold"
          style={{ borderColor: `${accent}55`, color: accent }}
        >
          <span>{language === "ta" ? "விழா நன்னாள்!" : "The celebration is here!"}</span>
        </p>
      </div>
    );
  }

  return (
    <div
      className={compact ? "mt-3 flex justify-center" : "mt-4 flex justify-center"}
      aria-label={`${parts.days} days, ${parts.hours} hours, ${parts.mins} minutes until event`}
    >
      <div
        className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tabular-nums"
        style={{
          borderColor: `${accent}45`,
          background: `${fg}08`,
          color: fg,
        }}
      >
        <span style={{ color: accent }}>
          {language === "ta" ? "இன்னும்" : "Starts in"}
        </span>
        <span>
          {String(parts.days).padStart(2, "0")}d - {String(parts.hours).padStart(2, "0")}h -{" "}
          {String(parts.mins).padStart(2, "0")}m - {String(parts.secs).padStart(2, "0")}s
        </span>
      </div>
    </div>
  );
}
