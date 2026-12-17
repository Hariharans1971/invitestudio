"use client";

function toIcsUtc(dateStr: string, timeStr: string, addDay = false): string {
  const base = new Date(`${dateStr}T${timeStr || "09:00"}:00+05:30`);
  if (Number.isNaN(base.getTime())) return "";
  if (addDay) base.setDate(base.getDate() + 1);
  return base.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

/**
 * Generates and downloads an `.ics` calendar file or opens Google Calendar
 * for a ceremony — zero backend changes required.
 */
export function CalendarActions({
  title,
  ceremonyName,
  date,
  startTime,
  endTime,
  endsNextDay,
  location,
  accent = "#c99a3c",
  fg = "#1f1a14",
  language = "en",
}: {
  title: string;
  ceremonyName: string;
  date: string;
  startTime: string;
  endTime: string;
  endsNextDay?: boolean;
  location: string;
  accent?: string;
  fg?: string;
  language?: "en" | "ta";
}) {
  if (!date) return null;
  const startUtc = toIcsUtc(date, startTime || "09:00", false);
  const endUtc = toIcsUtc(date, endTime || startTime || "11:00", Boolean(endsNextDay));
  if (!startUtc || !endUtc) return null;

  const summary = `${title} — ${ceremonyName}`;
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    summary,
  )}&dates=${startUtc}/${endUtc}&location=${encodeURIComponent(location)}`;

  function downloadIcs() {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//InviteStudio//Ceremony//EN",
      "BEGIN:VEVENT",
      `UID:${date}-${startUtc}@invitestudio.local`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z")}`,
      `DTSTART:${startUtc}`,
      `DTEND:${endUtc}`,
      `SUMMARY:${escapeIcs(summary)}`,
      location ? `LOCATION:${escapeIcs(location)}` : "",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .filter(Boolean)
      .join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ceremonyName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "ceremony"}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={downloadIcs}
        className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors hover:opacity-100 opacity-90"
        style={{ borderColor: `${accent}55`, color: fg }}
      >
        <span aria-hidden="true">📅</span>
        <span>{language === "ta" ? "நாள்காட்டியில் சேர் (.ics)" : "Save .ics"}</span>
      </button>
      <a
        href={gcalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors hover:opacity-100 opacity-90"
        style={{ borderColor: `${accent}55`, color: fg }}
      >
        <span>{language === "ta" ? "Google Calendar ↗" : "Google Calendar ↗"}</span>
      </a>
    </div>
  );
}
