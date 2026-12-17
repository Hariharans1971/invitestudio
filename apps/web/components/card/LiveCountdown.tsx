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
      <div className="mt-6 flex justify-center">
        <p
          className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium"
          style={{ borderColor: `${accent}55`, color: accent }}
        >
          <span aria-hidden="true">✦</span>
          <span>{language === "ta" ? "விழா நன்னாள்!" : "The celebration is here!"}</span>
        </p>
      </div>
    );
  }

  const units = [
    { value: parts.days, label: language === "ta" ? "நாட்கள்" : "Days" },
    { value: parts.hours, label: language === "ta" ? "மணி" : "Hrs" },
    { value: parts.mins, label: language === "ta" ? "நிமிடம்" : "Min" },
    { value: parts.secs, label: language === "ta" ? "விநாடி" : "Sec" },
  ];

  return (
    <div
      className={compact ? "mt-5" : "mt-7"}
      aria-label={`${parts.days} days, ${parts.hours} hours, ${parts.mins} minutes until ceremony`}
    >
      <p
        className="mb-2.5 text-center text-[0.6rem] font-semibold tracking-[0.22em] uppercase opacity-80"
        style={{ color: accent }}
      >
        {language === "ta" ? "சுப முகூர்த்தத்திற்கு இன்னும்" : "Counting down to the muhurtham"}
      </p>
      <div className="mx-auto grid max-w-xs grid-cols-4 gap-2">
        {units.map((u) => (
          <div
            key={u.label}
            className="flex flex-col items-center rounded-[10px] border px-2 py-2 text-center"
            style={{
              borderColor: `${accent}40`,
              background: `${fg}08`,
            }}
          >
            <span
              className="font-display text-xl leading-none tabular-nums sm:text-2xl"
              style={{ color: accent }}
            >
              {String(u.value).padStart(2, "0")}
            </span>
            <span
              className={`mt-1 text-[0.56rem] tracking-[0.12em] uppercase opacity-75 ${
                language === "ta" ? "font-tamil tracking-normal" : ""
              }`}
              style={{ color: fg }}
            >
              {u.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
